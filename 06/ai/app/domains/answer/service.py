import os

from google import genai
import ollama

GOOGLE_MODEL = os.getenv("GOOGLE_MODEL", "")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "")


def answer_gemini(
    client: genai.Client,
    text: str,
    docs: list[list[str]] | None = None,
):
    assert GOOGLE_MODEL

    prompt = "\n".join(
        [
            "Answer the question in Korean refer to the documents.",
            "If you cannot find any facts from documents, then notify it to user definitely",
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


def answer_ollama(
    client: ollama.Client,
    text: str,
    docs: list[list[str]] | None = None,
):
    assert OLLAMA_MODEL

    response = client.chat(
        model=OLLAMA_MODEL,
        messages=[
            {
                "role": "system",
                "content": "\n".join(
                    [
                        "Answer the question in Korean refer to the documents.",
                        "If you cannot find any facts from documents, then notice it to user definitely",
                    ]
                ),
            },
            {
                "role": "system",
                "content": "\n".join(
                    [
                        "[Documents]",
                        *([words for doc in docs for words in doc] if docs else []),
                    ]
                ),
            },
            {
                "role": "user",
                "content": text,
            },
        ],
    )
    return response
