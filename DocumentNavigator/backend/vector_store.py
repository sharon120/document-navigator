import faiss
import numpy as np
import pickle
import os

VECTOR_DB = "../vector_db"

os.makedirs(VECTOR_DB, exist_ok=True)


def save_vectors(embeddings, chunks):
    embeddings = np.array(embeddings).astype("float32")

    dimension = embeddings.shape[1]

    index = faiss.IndexFlatL2(dimension)

    index.add(embeddings)

    faiss.write_index(index, f"{VECTOR_DB}/index.faiss")

    with open(f"{VECTOR_DB}/chunks.pkl", "wb") as f:
        pickle.dump(chunks, f)

    return len(chunks)