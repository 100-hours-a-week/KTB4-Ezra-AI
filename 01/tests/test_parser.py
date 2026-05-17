import json
from datetime import UTC, datetime

import pytest

from access_episodes import ParseLineError, parse_file, parse_line


TRAEFIK_JSONL = (
    '{"ClientAddr":"46.151.178.13:50812","ClientHost":"46.151.178.13",'
    '"ClientPort":"50812","ClientUsername":"-","DownstreamContentSize":19,'
    '"DownstreamStatus":404,"Duration":17560,"GzipRatio":0,"OriginContentSize":0,'
    '"OriginDuration":0,"OriginStatus":0,"Overhead":17560,'
    '"RequestAddr":"125.159.162.186:443","RequestContentSize":0,'
    '"RequestCount":256619,"RequestHost":"125.159.162.186",'
    '"RequestMethod":"PROPFIND","RequestPath":"/","RequestPort":"443",'
    '"RequestProtocol":"HTTP/1.1","RequestScheme":"https","RetryAttempts":0,'
    '"SpanId":"5ebb006a9dd3b5fe",'
    '"StartLocal":"2026-05-17T22:49:03.151703518+09:00",'
    '"StartUTC":"2026-05-17T13:49:03.151703518Z",'
    '"TLSCipher":"TLS_AES_128_GCM_SHA256","TLSVersion":"1.3",'
    '"TraceId":"a2d1d248526ecf0835cdce91e7ffed6c",'
    '"downstream_Content-Type":"text/plain; charset=utf-8",'
    '"downstream_X-Content-Type-Options":"nosniff","entryPointName":"websecure",'
    '"level":"info","msg":"","request_Referer":"http://125.159.162.186:443/",'
    '"request_User-Agent":"-","request_X-Forwarded-Host":"125.159.162.186:443",'
    '"request_X-Forwarded-Port":"443","request_X-Forwarded-Proto":"https",'
    '"request_X-Forwarded-Server":"96750554cf92",'
    '"request_X-Real-Ip":"46.151.178.13","time":"2026-05-17T22:49:03+09:00"}'
)
TRAEFIK_RAW_SHA256 = (
    "a8a0b1b979e5eaabb8ffb0308769fcad1884b407e0a589d8233a125392486242"
)
TRAEFIK_LOG_ID = (
    "f27ac24381523626ad9e265607130dc48f5d9670ccb474252a77e3f48ca07b64"
)


def traefik_line_with(**overrides: object) -> str:
    data = json.loads(TRAEFIK_JSONL)
    for key, value in overrides.items():
        if value is _MISSING:
            del data[key]
        else:
            data[key] = value
    return json.dumps(data, separators=(",", ":"))


class _Missing:
    pass


_MISSING = _Missing()


def test_parse_line_maps_traefik_jsonl_to_log_record() -> None:
    record = parse_line(TRAEFIK_JSONL, source="access.log", line_number=1)

    assert record.source == "access.log"
    assert record.line_number == 1
    assert record.raw_sha256 == TRAEFIK_RAW_SHA256
    assert record.log_id == TRAEFIK_LOG_ID
    assert record.observed_at == datetime(2026, 5, 17, 13, 49, 3, tzinfo=UTC)
    assert record.client_host == "46.151.178.13"
    assert record.request_host == "125.159.162.186"
    assert record.request_method == "PROPFIND"
    assert record.request_path == "/"
    assert record.downstream_status == 404
    assert record.user_agent == "-"
    assert record.fields["StartUTC"] == "2026-05-17T13:49:03.151703518Z"
    assert record.fields["StartLocal"] == "2026-05-17T22:49:03.151703518+09:00"


def test_parse_line_accepts_newline_without_changing_raw_sha256() -> None:
    without_newline = parse_line(TRAEFIK_JSONL, source="access.log", line_number=1)
    with_newline = parse_line(f"{TRAEFIK_JSONL}\n", source="access.log", line_number=1)

    assert with_newline.raw_sha256 == without_newline.raw_sha256
    assert with_newline.log_id == without_newline.log_id


def test_parse_line_rejects_broken_json() -> None:
    with pytest.raises(ParseLineError, match="not valid JSON"):
        parse_line("{broken", source="access.log", line_number=1)


def test_parse_line_preserves_abnormal_request_shape_as_log_record() -> None:
    line = traefik_line_with(
        ClientHost=None,
        RequestPath=None,
        DownstreamStatus="404",
        **{"request_User-Agent": 123},
    )

    record = parse_line(line, source="access.log", line_number=1)

    assert record.client_host == ""
    assert record.request_path == ""
    assert record.downstream_status == 404
    assert record.user_agent == "123"
    assert record.fields["ClientHost"] is None
    assert record.fields["RequestPath"] is None
    assert record.fields["DownstreamStatus"] == "404"
    assert record.fields["request_User-Agent"] == 123


def test_parse_file_returns_records_and_parse_error_count(tmp_path) -> None:
    path = tmp_path / "access.log"
    schema_line = traefik_line_with(ClientHost=None, DownstreamStatus="404")
    missing_line = traefik_line_with(RequestHost=_MISSING)
    datetime_line = traefik_line_with(StartUTC="not-a-datetime")
    path.write_text(
        f"{TRAEFIK_JSONL}\n"
        f"{schema_line}\n"
        f"{missing_line}\n"
        f"{datetime_line}\n"
        "{broken\n",
        encoding="utf-8",
    )

    result = parse_file(path)

    assert result.parse_error_count == 1
    assert result.parse_issue_counts == {
        "json_decode": 1,
        "missing_field": 1,
        "schema": 1,
        "datetime": 1,
    }
    assert len(result.records) == 4
    assert result.records[0].source == str(path)
    assert result.records[0].line_number == 1
    assert result.records[0].observed_at == datetime(
        2026, 5, 17, 13, 49, 3, tzinfo=UTC
    )
    assert result.records[1].client_host == ""
    assert result.records[1].downstream_status == 404
    assert result.records[2].request_host == ""
    assert result.records[3].observed_at == datetime(
        2026, 5, 17, 13, 49, 3, tzinfo=UTC
    )
