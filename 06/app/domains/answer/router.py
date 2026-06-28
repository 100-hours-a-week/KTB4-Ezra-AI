# from google import genai
import ollama
from fastapi import APIRouter, Depends
from chromadb import Collection

from app.core.database import get_database_collection

# from app.core.gemini import get_gemini_client
from app.core.ollama import get_ollama_client
from app.domains.search import service as search_service
from app.domains.answer import service as answer_service

router = APIRouter(prefix="/answer")


@router.get("")
def answer(
    query: str,
    collection: Collection = Depends(get_database_collection),
    ollama_client: ollama.Client = Depends(get_ollama_client),
):
    docs = search_service.query_collection(query, top_k=3, collection=collection)
    answer = answer_service.answer_ollama(
        client=ollama_client,
        text=query,
        docs=docs["documents"],
    )
    return answer
