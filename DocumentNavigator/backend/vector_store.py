import os
import pickle
import faiss
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
VECTOR_DB = os.path.join(BASE_DIR, "vector_db")

os.makedirs(VECTOR_DB, exist_ok=True)


def save_vectors(embeddings, chunks):
    embeddings = np.array(embeddings).astype("float32")

    dimension = embeddings.shape[1]

    index = faiss.IndexFlatL2(dimension)

    index.add(embeddings)

    faiss.write_index(index, os.path.join(VECTOR_DB, "index.faiss"))

    with open(os.path.join(VECTOR_DB, "chunks.pkl"), "wb") as f:
        pickle.dump(chunks, f)

    return len(chunks)