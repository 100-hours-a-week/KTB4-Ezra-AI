import base64
import hashlib
import hmac
import os

SCRYPT_N = 2**16
SCRYPT_R = 8
SCRYPT_P = 1
SCRYPT_DKLEN = 64
SCRYPT_SALTBYTES = 16
SCRYPT_MAXMEM = 128 * SCRYPT_N * SCRYPT_R * 2


def hash_password(password: str) -> str:
    salt = os.urandom(SCRYPT_SALTBYTES)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=SCRYPT_N,
        r=SCRYPT_R,
        p=SCRYPT_P,
        dklen=SCRYPT_DKLEN,
        maxmem=SCRYPT_MAXMEM,
    )
    salt_b64 = base64.b64encode(salt).decode("ascii")
    digest_b64 = base64.b64encode(digest).decode("ascii")
    return (
        f"scrypt${digest_b64}${salt_b64}${SCRYPT_N}"
        f"${SCRYPT_R}${SCRYPT_P}${SCRYPT_DKLEN}"
    )


def verify_password(password: str, encoded_hash: str) -> bool:
    algorithm, digest_b64, salt_b64, n, r, p, dklen = encoded_hash.split("$")
    if algorithm != "scrypt":
        return False

    salt = base64.b64decode(salt_b64)
    stored_digest = base64.b64decode(digest_b64)
    n_i, r_i = int(n), int(r)
    challenged_digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=n_i,
        r=r_i,
        p=int(p),
        dklen=int(dklen),
        maxmem=128 * n_i * r_i * 2,
    )
    return hmac.compare_digest(challenged_digest, stored_digest)
