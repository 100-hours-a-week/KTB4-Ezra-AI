import os
from pathlib import Path

from langchain_core.documents import Document
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

DATABASE_PATH = os.environ.get("DATABASE_PATH", "")
DOCUMENT_PATH = os.environ.get("DOCUMENT_PATH", "")
OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "")
OLLAMA_MODEL_EMBEDDING = os.environ.get("OLLAMA_MODEL_EMBEDDING", "")

assert (
    DATABASE_PATH and DOCUMENT_PATH and OLLAMA_HOST and OLLAMA_MODEL_EMBEDDING
), "No environment variables"


def index_documents():
    embeddings = OllamaEmbeddings(model=OLLAMA_MODEL_EMBEDDING)
    vector_store = Chroma(
        collection_name="lecture_summary",
        embedding_function=embeddings,
        persist_directory=DATABASE_PATH,
    )

    docs: list[Document] = []
    directory = Path(DOCUMENT_PATH)
    for path in directory.rglob("*"):
        if path.is_file() and not vector_store.get(where={"source": str(path)})["ids"]:
            docs.extend(TextLoader(path, encoding="utf-8").load())
    if not docs:
        return
    print(f"Indexing {len(docs)} documents...", end="", flush=True)
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50,
    )
    docs = splitter.split_documents(docs)
    vector_store.add_documents(docs)
    print("\rDone" + " " * 20, flush=True)
