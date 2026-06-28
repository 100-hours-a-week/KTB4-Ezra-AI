from google import genai


def get_gemini_client():
    client = genai.Client()
    try:
        yield client
    finally:
        client.close()
