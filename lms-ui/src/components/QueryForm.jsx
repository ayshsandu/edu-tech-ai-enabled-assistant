import { useState } from 'react'
import { Send, Sparkles } from 'lucide-react'
import './QueryForm.css'

function QueryForm({ onSubmit, isLoading }) {
  const [query, setQuery] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (query.trim() && !isLoading) {
      onSubmit(query.trim())
    }
  }

  return (
    <div className="card query-form-card">
      <div className="query-form-header">
        <Sparkles size={24} className="query-icon" />
        <div>
          <h2 className="query-form-title">EduTech Learning Query</h2>
          <p className="query-form-subtitle">
            Ask about coursework, library resources, or project status
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="query-form">
        <div className="form-group">
          <label htmlFor="query" className="form-label">
            Your Question
          </label>
          <textarea
            id="query"
            className="form-textarea"
            placeholder="Example: Find resources for my History assignment on the Internet and check the status of my AI Ethics project."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isLoading}
            rows={4}
          />
          <div className="query-help">
            <p>
              💡 <strong>Tips:</strong> Ask about library resources, course materials,
              project status, or collaboration details.
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-submit"
          disabled={!query.trim() || isLoading}
        >
          {isLoading ? (
            <>
              <div className="spinner" style={{ width: '20px', height: '20px' }}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>
              Analyzing...
            </>
          ) : (
            <>
              <Send size={20} />
              Submit Query
            </>
          )}
        </button>
      </form>
    </div>
  )
}

export default QueryForm
