import os
import re
from pathlib import Path

from langchain_core.agents import create_agent
from langchain_core.documents import Document
from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from tqdm import tqdm

CHROMADB_PATH = os.environ.get("CHROMADB_PATH", "")
DOCUMENT_PATH = os.environ.get("DOCUMENT_PATH", "")
OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "")
OLLAMA_MODEL_EMBEDDING = os.environ.get("OLLAMA_MODEL_EMBEDDING", "")

assert CHROMADB_PATH and DOCUMENT_PATH and OLLAMA_HOST and OLLAMA_MODEL_EMBEDDING

vector_store = Chroma(
    collection_name="summaries",
    embedding_function=OllamaEmbeddings(
        model=OLLAMA_MODEL_EMBEDDING,
    ),
    persist_directory=CHROMADB_PATH,
)


def create_indices():
    N_CHUNK = 2048
    SECTION_SEPARATOR = re.compile(r"^\s*---\s*$", re.MULTILINE)

    directory = Path(DOCUMENT_PATH)
    for path in tqdm(directory.rglob("*"), desc="Indexing"):
        if path.is_file():
            texts = path.read_text(encoding="utf-8")
            texts = SECTION_SEPARATOR.split(texts)
            documents = [
                Document(chunk, metadata={"source": path.name, "part": i})
                for text in texts
                for i in range(0, len(text), N_CHUNK)
                if (chunk := text[i : i + N_CHUNK].strip())
            ]
            ids = [f"{path.name}:{i}" for i in range(len(documents))]
            for id, document in zip(ids, documents):
                if vector_store.get_by_ids([id]) or not document.page_content:
                    continue
                vector_store.add_documents(
                    ids=[id],
                    documents=[document],
                )


def get_retriever():
    return vector_store.as_retriever()
