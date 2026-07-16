import faiss
import pickle
from sentence_transformers import SentenceTransformer

VECTOR_DB = "../vector_db"

model = None


def get_model():
    global model

    if model is None:
        model = SentenceTransformer("all-MiniLM-L6-v2")

    return model


def search(query, top_k=3):

    index = faiss.read_index(f"{VECTOR_DB}/index.faiss")

    with open(f"{VECTOR_DB}/chunks.pkl", "rb") as f:
        chunks = pickle.load(f)

    model = get_model()

    query_embedding = model.encode(
        [query],
        convert_to_numpy=True
    ).astype("float32")

    distances, indices = index.search(query_embedding, top_k)

    results = []

    for i in indices[0]:
        if i != -1:
            results.append(chunks[i])

    return results