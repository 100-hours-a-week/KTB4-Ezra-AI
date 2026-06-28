import os

from ollama import Client

OLLAMA_HOST = os.getenv("OLLAMA_HOST", "")
OLLAMA_API_KEY = os.getenv("OLLAMA_API_KEY", "")

assert OLLAMA_HOST, "Empty environment variable: OLLAMA_HOST"


def get_ollama_client():
    client = Client(
        host=OLLAMA_HOST,
        headers={
            "Authorization": ("Bearer " + OLLAMA_API_KEY) if OLLAMA_API_KEY else ""
        },
    )
    try:
        yield client
    finally:
        client.close()
