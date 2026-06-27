from chromadb import Collection


def query_collection(
    text: str,
    top_k: int,
    collection: Collection,
):
    results = collection.query(
        query_texts=[text],
        n_results=top_k,
        include=["documents", "distances"],
    )
    return results
