import os

from google import genai

GOOGLE_MODEL = os.getenv("GOOGLE_MODEL", "")
assert GOOGLE_MODEL, "No environment variable: GOOGLE_MODEL"


def answer(
    text: str,
    client: genai.Client,
    docs: list[list[str]] | None = None,
):
    prompt = "\n".join(
        [
            "Answer the question in Korean refer to the documents.",
            "Do not mention the documents like 'According the documents...'",
            "If you cannot find any facts from documents, then say '잘 모르겠습니다. 다음 방문 때까지 최대한 공부해오겠습니다.'",
            "",
            "[Documents]",
            *([words for doc in docs for words in doc] if docs else []),
            "",
            "[Question]",
            text,
        ]
    )
    response = client.models.generate_content(
        model=GOOGLE_MODEL,
        contents=prompt,
    )
    return response
