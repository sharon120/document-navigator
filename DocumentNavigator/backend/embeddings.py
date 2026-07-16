from sentence_transformers import SentenceTransformer

model = None


def get_model():
    global model

    if model is None:
        model = SentenceTransformer("all-MiniLM-L6-v2")

    return model


def create_embeddings(chunks):
    model = get_model()

    embeddings = model.encode(
        chunks,
        batch_size=8,
        convert_to_numpy=True,
        show_progress_bar=False
    )

    return embeddings