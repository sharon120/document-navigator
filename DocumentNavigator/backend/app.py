from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from pdf_loader import save_pdf, read_pdf
from chunker import split_text
from embeddings import create_embeddings
from vector_store import save_vectors
from search import search
from gemini import generate_answer

app = FastAPI(
    title="Document Navigator",
    description="Transparent RAG Assistant",
    version="1.0"
)

# -------------------- CORS --------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://document-navigator-sand.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- Models --------------------

class Question(BaseModel):
    question: str

# -------------------- Routes --------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to Document Navigator!"
    }


from fastapi import HTTPException
import traceback


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    try:
        path = save_pdf(file)

        text = read_pdf(path)

        chunks = split_text(text)

        embeddings = create_embeddings(chunks)

        stored = save_vectors(embeddings, chunks)

        return {
            "filename": file.filename,
            "characters": len(text),
            "total_chunks": len(chunks),
            "embedding_dimension": len(embeddings[0]),
            "stored_vectors": stored,
            "first_chunk": chunks[0]
        }

    except Exception as e:
        traceback.print_exc()
        # Treat invalid PDF / corrupted file as a client error
        if isinstance(e, ValueError):
            raise HTTPException(status_code=400, detail=str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ask")
def ask_question(request: Question):

    retrieved_chunks = search(request.question)

    context = "\n\n".join(retrieved_chunks)

    answer = generate_answer(request.question, context)

    return {
        "answer": answer
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }