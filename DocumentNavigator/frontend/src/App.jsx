import { useState, useRef, useEffect, useCallback } from 'react'
import './App.css'

const API_BASE = 'https://document-navigator-api.onrender.com'

function App() {
  // ---------- State ----------
  const [file, setFile] = useState(null)
  const [uploadState, setUploadState] = useState('idle') // idle | uploading | success | error
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResult, setUploadResult] = useState(null)
  const [dragActive, setDragActive] = useState(false)

  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isAsking, setIsAsking] = useState(false)
  const [error, setError] = useState(null)

  const fileInputRef = useRef(null)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  // ---------- Helpers ----------
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isAsking, scrollToBottom])

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [error])

  const formatTime = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num?.toString() || '0'
  }

  // ---------- File Upload ----------
  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile && droppedFile.type === 'application/pdf') {
      handleFileSelect(droppedFile)
    } else {
      setError('Please upload a PDF file.')
    }
  }, [])

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile)
    setUploadState('idle')
    setUploadResult(null)
    setMessages([])
    uploadFile(selectedFile)
  }

  const handleFileInputChange = (e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      handleFileSelect(selectedFile)
    }
  }

  const uploadFile = async (fileToUpload) => {
    setUploadState('uploading')
    setUploadProgress(0)
    setError(null)

    const formData = new FormData()
    formData.append('file', fileToUpload)

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 300)

    try {
      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`)
      }

      const data = await response.json()
      setUploadProgress(100)
      setUploadResult(data)

      setTimeout(() => {
        setUploadState('success')
      }, 500)
    } catch (err) {
      clearInterval(progressInterval)
      setUploadState('error')
      setError(err.message || 'Failed to upload file. Is the backend running?')
    }
  }

  const removeFile = () => {
    setFile(null)
    setUploadState('idle')
    setUploadResult(null)
    setUploadProgress(0)
    setMessages([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // ---------- Chat ----------
  const askQuestion = async (question) => {
    if (!question.trim() || isAsking || uploadState !== 'success') return

    const userMessage = {
      role: 'user',
      content: question.trim(),
      time: formatTime(),
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsAsking(true)

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }

    try {
      const response = await fetch(`${API_BASE}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question.trim() }),
      })

      if (!response.ok) {
        throw new Error(`Request failed: ${response.statusText}`)
      }

      const data = await response.json()

      const aiMessage = {
        role: 'ai',
        content: data.answer,
        time: formatTime(),
      }

      setMessages(prev => [...prev, aiMessage])
    } catch (err) {
      setError(err.message || 'Failed to get an answer. Please try again.')
      const errorMessage = {
        role: 'ai',
        content: 'Sorry, I encountered an error while processing your question. Please try again.',
        time: formatTime(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsAsking(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      askQuestion(inputValue)
    }
  }

  const handleTextareaInput = (e) => {
    setInputValue(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  const suggestions = [
    '📋 Summarize this document',
    '🔑 What are the key points?',
    '📊 List the main topics',
  ]

  // ---------- Render ----------
  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar" id="navbar">
        <div className="navbar__brand">
          <div className="navbar__logo">D</div>
          <div>
            <div className="navbar__title">Document Navigator</div>
            <div className="navbar__subtitle">AI-Powered Assistant</div>
          </div>
        </div>
        <div className="navbar__status" id="health-status">
          <span className="navbar__status-dot"></span>
          System Online
        </div>
      </nav>

      {/* Main Content */}
      <main className="main">
        {/* Sidebar */}
        <aside className="sidebar">
          {/* Upload Panel */}
          <div className="panel" id="upload-panel">
            <div className="panel__header">
              <div className="panel__icon panel__icon--upload">📄</div>
              <span className="panel__title">Upload Document</span>
            </div>
            <div className="panel__body">
              {uploadState !== 'success' ? (
                <>
                  <div
                    className={`upload-zone ${dragActive ? 'upload-zone--active' : ''} ${uploadState === 'uploading' ? 'upload-zone--disabled' : ''}`}
                    id="upload-zone"
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => uploadState !== 'uploading' && fileInputRef.current?.click()}
                  >
                    <span className="upload-zone__icon">
                      {dragActive ? '📥' : '📎'}
                    </span>
                    <p className="upload-zone__text">
                      <strong>Click to upload</strong> or drag & drop
                    </p>
                    <p className="upload-zone__hint">PDF files only • Max 50MB</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleFileInputChange}
                      id="file-input"
                    />
                  </div>

                  {uploadState === 'uploading' && (
                    <div className="upload-progress" id="upload-progress">
                      <div className="upload-progress__bar-track">
                        <div
                          className="upload-progress__bar-fill"
                          style={{ width: `${Math.min(uploadProgress, 100)}%` }}
                        />
                      </div>
                      <div className="upload-progress__info">
                        <span>{file?.name}</span>
                        <span>{Math.round(uploadProgress)}%</span>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="file-info animate-fade-in" id="file-info">
                  <div className="file-info__name">
                    <span className="file-info__name-icon">📄</span>
                    <span className="file-info__name-text">{file?.name}</span>
                    <button
                      className="file-info__remove"
                      onClick={removeFile}
                      title="Remove file"
                      id="remove-file-btn"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="file-info__stats">
                    <div className="file-info__stat">
                      <div className="file-info__stat-label">Characters</div>
                      <div className="file-info__stat-value">{formatNumber(uploadResult?.characters)}</div>
                    </div>
                    <div className="file-info__stat">
                      <div className="file-info__stat-label">Chunks</div>
                      <div className="file-info__stat-value">{uploadResult?.total_chunks}</div>
                    </div>
                    <div className="file-info__stat">
                      <div className="file-info__stat-label">Vectors</div>
                      <div className="file-info__stat-value">{uploadResult?.stored_vectors}</div>
                    </div>
                    <div className="file-info__stat">
                      <div className="file-info__stat-label">Dimensions</div>
                      <div className="file-info__stat-value">{uploadResult?.embedding_dimension}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* How it Works Panel */}
          <div className="panel" id="info-panel">
            <div className="panel__header">
              <div className="panel__icon panel__icon--info">💡</div>
              <span className="panel__title">How it Works</span>
            </div>
            <div className="panel__body">
              <div className="file-info">
                <div className="file-info__name" style={{ borderColor: 'rgba(99, 102, 241, 0.15)' }}>
                  <span className="file-info__name-icon">1️⃣</span>
                  <span className="file-info__name-text" style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                    Upload a PDF document
                  </span>
                </div>
                <div className="file-info__name" style={{ borderColor: 'rgba(99, 102, 241, 0.15)' }}>
                  <span className="file-info__name-icon">2️⃣</span>
                  <span className="file-info__name-text" style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                    AI processes & indexes the content
                  </span>
                </div>
                <div className="file-info__name" style={{ borderColor: 'rgba(99, 102, 241, 0.15)' }}>
                  <span className="file-info__name-icon">3️⃣</span>
                  <span className="file-info__name-text" style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)' }}>
                    Ask questions — get instant answers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Chat Panel */}
        <section className="chat" id="chat-panel">
          <div className="chat__header">
            <div className="chat__header-left">
              <div className="chat__header-icon">💬</div>
              <span className="chat__header-title">AI Assistant</span>
            </div>
            {messages.length > 0 && (
              <span className="chat__header-badge">
                {messages.filter(m => m.role === 'user').length} questions
              </span>
            )}
          </div>

          <div className="chat__messages" id="chat-messages">
            {uploadState !== 'success' ? (
              <div className="chat__disabled-overlay">
                <span className="chat__disabled-icon">🔒</span>
                <p className="chat__disabled-text">
                  Upload a PDF document to start asking questions. The AI will use the document content to provide accurate answers.
                </p>
              </div>
            ) : messages.length === 0 ? (
              <div className="chat__welcome">
                <div className="chat__welcome-icon">🤖</div>
                <h2 className="chat__welcome-title">Ready to assist!</h2>
                <p className="chat__welcome-text">
                  Your document has been processed. Ask me anything about <strong>{file?.name}</strong> and I'll find the answer.
                </p>
                <div className="chat__welcome-suggestions">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="chat__suggestion"
                      onClick={() => askQuestion(suggestion.replace(/^[^\s]+\s/, ''))}
                      id={`suggestion-${index}`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`message message--${msg.role}`}
                    id={`message-${index}`}
                  >
                    <div className="message__avatar">
                      {msg.role === 'ai' ? '🤖' : '👤'}
                    </div>
                    <div className="message__content">
                      <div className="message__bubble">
                        {msg.content}
                      </div>
                      <span className="message__time">{msg.time}</span>
                    </div>
                  </div>
                ))}

                {isAsking && (
                  <div className="message message--ai" id="typing-indicator">
                    <div className="message__avatar">🤖</div>
                    <div className="message__content">
                      <div className="message__bubble">
                        <div className="typing-indicator">
                          <span className="typing-indicator__dot"></span>
                          <span className="typing-indicator__dot"></span>
                          <span className="typing-indicator__dot"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat__input-area" id="chat-input-area">
            <div className="chat__input-wrapper">
              <textarea
                ref={textareaRef}
                className="chat__input"
                id="chat-input"
                placeholder={uploadState === 'success' ? 'Ask a question about your document...' : 'Upload a document first...'}
                value={inputValue}
                onChange={handleTextareaInput}
                onKeyDown={handleKeyDown}
                disabled={uploadState !== 'success' || isAsking}
                rows={1}
              />
              <button
                className="chat__send-btn"
                id="send-btn"
                onClick={() => askQuestion(inputValue)}
                disabled={!inputValue.trim() || isAsking || uploadState !== 'success'}
                title="Send message"
              >
                ➤
              </button>
            </div>
            <p className="chat__input-hint">
              Press Enter to send • Shift+Enter for new line
            </p>
          </div>
        </section>
      </main>

      {/* Error Toast */}
      {error && (
        <div className="error-toast" id="error-toast">
          ⚠️ {error}
        </div>
      )}
    </div>
  )
}

export default App
