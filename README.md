# 📄 AI-Powered Document Navigator using Retrieval-Augmented Generation (RAG)

An AI-powered document question-answering application. Upload a PDF, ask questions in natural language, and get answers grounded in the document's own content, with source references.

---

## 📌 Problem Statement

Finding specific information in long documents means reading page after page or relying on keyword search, which misses answers phrased differently from the question. Large Language Models can answer questions fluently, but on their own they do not know the contents of a user's private document and can produce unsupported answers.

## 🎯 Objectives

- Reduce the manual effort of searching through documents.
- Retrieve information by **meaning** (semantic search), not just exact keywords.
- Generate answers grounded in the uploaded document using Retrieval-Augmented Generation.
- Show the document passages used, so answers can be verified.

## ✨ Key Features

- Upload a PDF by click or drag-and-drop (PDF only, up to 50 MB)
- Natural-language question answering over the uploaded document
- Semantic chunking and embedding of document text
- Vector similarity search with **FAISS**
- Answer generation with **Google Gemini**
- Source references for generated answers
- React chat interface with system status indicator

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python — <!-- CONFIRM: Flask / FastAPI --> |
| Vector Store | FAISS (`index.faiss`) with chunk metadata saved as `chunks.pkl` |
| Embeddings | <!-- CONFIRM: embedding model/library used in embeddings.py --> |
| LLM | Google Gemini — <!-- CONFIRM: model name from gemini.py / models.txt --> |
| PDF Parsing | <!-- CONFIRM: library used in pdf_loader.py --> |

## 🏗️ System Architecture

```mermaid
flowchart LR
    U[User] -->|Upload PDF| F[React Frontend]
    F -->|HTTP| B[Python Backend]
    B --> L[PDF Loader<br/>Text Extraction]
    L --> P[Preprocessing]
    P --> C[Semantic Chunking]
    C --> E[Embedding Generation]
    E --> V[(FAISS Vector Index)]
    U -->|Question| F
    F --> B
    B --> Q[Query Embedding]
    Q --> S[Similarity Search]
    V --> S
    S --> R[Retrieved Context]
    R --> G[Gemini LLM]
    G --> A[Answer + Source References]
    A --> F
```

## 🔄 RAG Workflow

1. **Document Upload** – the user uploads a PDF through the web interface.
2. **Text Extraction** – text is extracted from the PDF (`pdf_loader.py`).
3. **Document Preprocessing** – extracted text is cleaned and normalized.
4. **Semantic Text Chunking** – the text is split into chunks (`chunker.py`).
5. **Embedding Generation** – each chunk is converted into a vector (`embeddings.py`).
6. **Vector Storage using FAISS** – vectors are stored in a FAISS index and chunk text in `chunks.pkl` (`vector_store.py`).
7. **Semantic Similarity Retrieval** – the question is embedded and the closest chunks are found (`search.py`).
8. **Context Retrieval** – the top matching chunks are assembled as context (`rag.py`).
9. **LLM-Based Answer Generation** – the question and context are sent to Gemini (`gemini.py`).
10. **Source References** – the passages used are returned with the answer.

## 📁 Project Structure

```
DocumentNavigator/
├── backend/
│   ├── app.py              # API server / entry point
│   ├── agent.py
│   ├── pdf_loader.py       # PDF text extraction
│   ├── chunker.py          # Text chunking
│   ├── embeddings.py       # Embedding generation
│   ├── vector_store.py     # FAISS index handling
│   ├── search.py           # Similarity search
│   ├── rag.py              # RAG pipeline
│   ├── gemini.py           # Gemini LLM integration
│   ├── utils.py
│   ├── requirements.txt
│   ├── .env.example        # Environment variable template
│   └── sample.pdf          # Sample document for testing
├── frontend/
│   ├── src/                # React components (App.jsx, main.jsx, CSS)
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## ⚙️ Installation and Execution

### Prerequisites
- Python 3.x
- Node.js and npm
- A Google Gemini API key

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
```

Create a `.env` file from the template and add your key:
```bash
copy .env.example .env         # Windows
# cp .env.example .env         # macOS / Linux
```
<!-- CONFIRM: variable name(s) expected by gemini.py -->

Start the backend:
```bash
<!-- CONFIRM: e.g. python app.py  OR  uvicorn app:app --reload -->
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.
### 🔗 **Live demo:**
```
https://document-navigator-sand.vercel.app
```
### **Deployment:**
```
Frontend on Vercel, backend on Render (Python 3.12)
```
## 💬 Example Questions

After uploading a document, you can ask things like:

- "Summarize this document in a few points."
- "What are the key requirements mentioned?"
- "What does the document say about <topic>?"
- "Who is the document addressed to?"
- "List the important dates or deadlines."

## ⚠️ Limitations

- Supports **PDF files only** (maximum 50 MB).
- Answer quality depends on the quality of text extraction; scanned PDFs without selectable text may not work.
- Answers depend on the Gemini API and require an internet connection and API key.
- <!-- Add any other limitations you observed during testing -->

## 🚀 Future Enhancements

Ideas for extending the project:

- Support more file formats (DOCX, TXT)
- Multi-document question answering
- Conversation memory for follow-up questions
- Deployment as a hosted web application

## 👤 Author

**Sharon Harshini L M** — **Saveetha Engineering College**, Department of Computer Science and Engineering
