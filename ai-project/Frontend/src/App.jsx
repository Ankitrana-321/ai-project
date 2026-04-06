import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const getApiUrl = (path) => `${API_BASE_URL}${path}`;

function App() {
  const [health, setHealth] = useState({
    loading: true,
    error: '',
    data: null,
  });
  const [singleInput, setSingleInput] = useState('How much should I score in each subject to pass CA final?');
  const [singleResponse, setSingleResponse] = useState('');
  const [singleError, setSingleError] = useState('');
  const [singleLoading, setSingleLoading] = useState(false);

  const [batchText, setBatchText] = useState(
    'How much should I score in Accounts?\nHow much should I score in Law?\nHow much should I score in Audit?'
  );
  const [batchResponses, setBatchResponses] = useState([]);
  const [batchError, setBatchError] = useState('');
  const [batchLoading, setBatchLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('single');

  useEffect(() => {
    const checkBackendHealth = async () => {
      try {
        const { data } = await axios.get(getApiUrl('/api/health'));
        setHealth({
          loading: false,
          error: '',
          data,
        });
      } catch (error) {
        setHealth({
          loading: false,
          error: error.response?.data?.error ?? error.message ?? 'Backend is unreachable.',
          data: null,
        });
      }
    };

    checkBackendHealth();
  }, []);

  const handleSingleSubmit = async (event) => {
    event.preventDefault();
    setSingleLoading(true);
    setSingleError('');

    try {
      const { data } = await axios.post(getApiUrl('/api/ask'), {
        userInput: singleInput,
      });
      setSingleResponse(data.response ?? '');
    } catch (error) {
      setSingleError(error.response?.data?.error ?? 'Unable to fetch the single response.');
      setSingleResponse('');
    } finally {
      setSingleLoading(false);
    }
  };

  const handleBatchSubmit = async (event) => {
    event.preventDefault();
    setBatchLoading(true);
    setBatchError('');

    const userInputs = batchText
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

    try {
      const { data } = await axios.post(getApiUrl('/api/ask/batch'), {
        userInputs,
      });
      setBatchResponses(data.responses ?? []);
    } catch (error) {
      setBatchError(error.response?.data?.error ?? 'Unable to fetch batch responses.');
      setBatchResponses([]);
    } finally {
      setBatchLoading(false);
    }
  };

  return (
    <main className="app-container">
      {/* Background Elements */}
      <div className="gradient-bg"></div>
      <div className="floating-shapes"></div>

      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo">🧠</div>
            <div>
              <h1>EduMind AI</h1>
              <p className="subtitle">Intelligent Education Assistant</p>
            </div>
          </div>
          <div className="tech-stack">
            <span className="badge">⚡ FastAPI</span>
            <span className="badge">🗄️ MongoDB</span>
            <span className="badge">🤖 AI Powered</span>
          </div>
        </div>
      </header>

      {/* Status Section */}
      <section className="status-section">
        <div className={`status-box ${health.error ? 'error' : 'success'}`}>
          <div className="status-header">
            <div className="status-indicator"></div>
            <div>
              <h3>Backend Status</h3>
              <p className="status-text">
                {health.loading ? 'Checking connection...' : health.error ? 'Connection Failed' : 'Connected'}
              </p>
            </div>
          </div>
          {!health.loading && !health.error && (
            <div className="status-details">
              <span>MongoDB: <strong>{health.data?.mongoDb ? '✓' : '✗'}</strong></span>
              <span>Model: <strong>{health.data?.model}</strong></span>
            </div>
          )}
        </div>
      </section>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-btn ${activeTab === 'single' ? 'active' : ''}`}
          onClick={() => setActiveTab('single')}
        >
          <span className="tab-icon">💬</span>
          Single Question
        </button>
        <button 
          className={`tab-btn ${activeTab === 'batch' ? 'active' : ''}`}
          onClick={() => setActiveTab('batch')}
        >
          <span className="tab-icon">📝</span>
          Batch Questions
        </button>
      </div>

      {/* Main Content */}
      <section className="content-section">
        {/* Single Question Tab */}
        {activeTab === 'single' && (
          <div className="panel-container fade-in">
            <div className="panel">
              <div className="panel-header">
                <h2>Ask a Question</h2>
                <span className="endpoint">POST /api/ask</span>
              </div>

              <form onSubmit={handleSingleSubmit} className="form-group">
                <div className="input-wrapper">
                  <label htmlFor="singleInput">Your Question</label>
                  <textarea
                    id="singleInput"
                    value={singleInput}
                    onChange={(event) => setSingleInput(event.target.value)}
                    rows="5"
                    placeholder="Ask any education-related question..."
                    className="textarea"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={singleLoading}
                  className="btn btn-primary btn-lg"
                >
                  {singleLoading ? (
                    <>
                      <span className="spinner"></span> Thinking...
                    </>
                  ) : (
                    <>
                      <span>✨</span> Get Answer
                    </>
                  )}
                </button>
              </form>

              {/* Response Box */}
              <div className="response-section">
                <h3>Answer</h3>
                {singleError ? (
                  <div className="error-box">
                    <span className="error-icon">⚠️</span>
                    {singleError}
                  </div>
                ) : singleResponse ? (
                  <div className="response-content">
                    {singleResponse}
                  </div>
                ) : (
                  <div className="empty-state">
                    <span>📚</span>
                    <p>Ask a question to get started</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Batch Questions Tab */}
        {activeTab === 'batch' && (
          <div className="panel-container fade-in">
            <div className="panel">
              <div className="panel-header">
                <h2>Batch Processing</h2>
                <span className="endpoint">POST /api/ask/batch</span>
              </div>

              <form onSubmit={handleBatchSubmit} className="form-group">
                <div className="input-wrapper">
                  <label htmlFor="batchText">Questions (one per line)</label>
                  <textarea
                    id="batchText"
                    value={batchText}
                    onChange={(event) => setBatchText(event.target.value)}
                    rows="8"
                    placeholder="Enter multiple questions, one per line..."
                    className="textarea"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={batchLoading}
                  className="btn btn-success btn-lg"
                >
                  {batchLoading ? (
                    <>
                      <span className="spinner"></span> Processing...
                    </>
                  ) : (
                    <>
                      <span>⚡</span> Process Batch
                    </>
                  )}
                </button>
              </form>

              {/* Batch Response Box */}
              <div className="response-section">
                <h3>Answers</h3>
                {batchError ? (
                  <div className="error-box">
                    <span className="error-icon">⚠️</span>
                    {batchError}
                  </div>
                ) : batchResponses.length > 0 ? (
                  <div className="responses-list">
                    {batchResponses.map((response, index) => (
                      <div key={index} className="response-item">
                        <div className="response-number">{index + 1}</div>
                        <div className="response-text">{response}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <span>📋</span>
                    <p>Process questions to see answers</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>API Base: <code>{API_BASE_URL || '(same origin via Vite proxy)'}</code></p>
      </footer>
    </main>
  );
}

export default App;
