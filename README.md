<div align="center">

# Document Navigator

**AI-Powered Document Navigator using Retrieval-Augmented Generation (RAG)**

*Ask your documents anything. Get answers grounded in the source.*

Upload a PDF, ask questions in plain English, and Document Navigator retrieves the most relevant passages with semantic search and generates an answer with Google Gemini, with source references.

<p>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/FAISS-Vector%20Search-0467DF" alt="FAISS" />
  <img src="https://img.shields.io/badge/Google-Gemini-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" />
  <img src="https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=black" alt="Render" />
</p>

<p>
  <a href="https://document-navigator-sand.vercel.app"><b>🔗 Live Demo</b></a> ·
  <a href="#-system-architecture">Architecture</a> ·
  <a href="#-rag-workflow">RAG Workflow</a> ·
  <a href="#-installation-and-execution">Setup</a> ·
  <a href="#-limitations">Limitations</a>
</p>

"<img width="959" height="500" alt="image" src="https://github.com/user-attachments/assets/1a280ee9-70a4-4ff9-a16f-1e5a2750bf0a" />"

<sub>Final-year B.E Computer Science and Engineering project</sub>

</div>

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
- React chat interface with a system status indicator

## 🧰 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python 3.12 |
| Vector Store | FAISS (`index.faiss`), with chunk text saved as `chunks.pkl` |
| Embeddings | Embedding model loaded lazily on first use (`embeddings.py`) |
| LLM | Google Gemini via the Google Gemini SDK (`gemini.py`) |
| PDF Parsing | Text extraction in `pdf_loader.py` |
| Deployment | Frontend on Vercel, backend on Render |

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
document-navigator/
└── DocumentNavigator/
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
    │   ├── runtime.txt         # Python version for deployment
    │   └── sample.pdf          # Sample document for testing
    ├── frontend/
    │   ├── src/                # React components (App.jsx, main.jsx, CSS)
    │   ├── public/
    │   ├── index.html
    │   ├── package.json
    │   └── vite.config.js
    └── .gitignore
```

## ⚙️ Installation and Execution

### Prerequisites
- Python 3.12
- Node.js and npm
- A Google Gemini API key

### 1. Clone the repository
```bash
git clone https://github.com/sharon120/document-navigator.git
cd document-navigator/DocumentNavigator
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
```

Create a `.env` file inside `backend/` and add your Gemini API key:
```
<API_KEY_NAME_USED_IN_gemini.py>=your_api_key_here
```

Start the backend:
```bash
<BACKEND_START_COMMAND>
```

### 3. Frontend setup
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

### Live deployment
- **Live demo:** https://document-navigator-sand.vercel.app
- **Deployment:** frontend on Vercel, backend on Render (Python 3.12)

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
- Answers depend on the Gemini API and require an internet connection and an API key.

## 🚀 Future Enhancements

Ideas for extending the project:

- Support more file formats (DOCX, TXT)
- Multi-document question answering
- Conversation memory for follow-up questions

## 👤 Author

**Sharon Harshini L M** — Saveetha Engineering College, Department of Computer Science and Engineering
