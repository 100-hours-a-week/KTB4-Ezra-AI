# from google import genai
import ollama
from fastapi import APIRouter, Depends
from chromadb import Collection

from app.core.chroma import get_database_collection

# from app.core.gemini import get_gemini_client
from app.core.ollama import get_ollama_client
from app.domains.retrieval import service as retrieval_service
from app.domains.generation import service as generation_service

router = APIRouter(prefix="/generation")


@router.get("")
def generate(
    query: str,
    collection: Collection = Depends(get_database_collection),
    ollama_client: ollama.Client = Depends(get_ollama_client),
):
    answer = retrieval_service.retrieve()
    return answer
