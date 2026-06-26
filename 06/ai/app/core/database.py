import os
import re
from pathlib import Path
from typing import cast

import chromadb
from chromadb.api.types import EmbeddingFunction, Embeddable
from chromadb.utils.embedding_functions.ollama_embedding_function import (
    OllamaEmbeddingFunction,
)
from tqdm import tqdm

DATABASE_PATH = os.environ.get("DATABASE_PATH", "data/chroma")
DOCUMENT_PATH = os.environ.get("DOCUMENT_PATH", "data/raw")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://100.77.120.106:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3-embedding:4b")

chroma_client = chromadb.PersistentClient(path=DATABASE_PATH)
collection = chroma_client.get_or_create_collection(
    name="summaries",
    embedding_function=cast(
        EmbeddingFunction[Embeddable],
        OllamaEmbeddingFunction(
            url=OLLAMA_URL,
            model_name=OLLAMA_MODEL,
        ),
    ),
)


def get_database_collection():
    return collection


def create_indices():
    N = 2048
    SECTION_SEPARATOR = re.compile(r"^\s*---\s*$", re.MULTILINE)

    directory = Path(DOCUMENT_PATH)
    for path in tqdm(directory.rglob("*"), desc="Indexing"):
        if path.is_file():
            document = path.read_text(encoding="utf-8")
            sections = SECTION_SEPARATOR.split(document)
            sections = [
                chunk
                for text in sections
                for i in range(0, len(text), N)
                if (chunk := text[i : i + N].strip())
            ]
            ids = [f"{path.name}:{i}" for i in range(len(sections))]
            for id, section in zip(ids, sections):
                if collection.get(ids=[id]) or not section:
                    continue
                collection.upsert(
                    ids=ids,
                    documents=[section.strip() for section in sections],
                )
