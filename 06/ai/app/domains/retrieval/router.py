from fastapi import APIRouter, Depends
from chromadb import Collection

from app.core.database import get_database_collection
from app.domains.retrieval import service

router = APIRouter(prefix="/retrieval")


@router.get("/search")
def query_summaries(
    text: str,
    top_k: int = 5,
    collection: Collection = Depends(get_database_collection),
):
    results = service.query_collection(text, top_k, collection)
    return results
