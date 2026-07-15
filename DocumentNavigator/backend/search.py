import faiss
import pickle
import numpy as np
from sentence_transformers import SentenceTransformer

VECTOR_DB = "../vector_db"

model = SentenceTransformer("all-MiniLM-L6-v2")


def search(query, top_k=3):
    # Load FAISS index
    index = faiss.read_index(f"{VECTOR_DB}/index.faiss")

    # Load stored chunks
    with open(f"{VECTOR_DB}/chunks.pkl", "rb") as f:
        chunks = pickle.load(f)

    # Convert question to embedding
    query_embedding = model.encode([query]).astype("float32")

    # Search the index
    distances, indices = index.search(query_embedding, top_k)

    results = []

    for i in indices[0]:
        results.append(chunks[i])

    return results