import { useState, useEffect } from 'react'
import { Database, Activity, Server, PlayCircle, RefreshCw, FileText, X } from 'lucide-react'
import { useAuthContext } from '@asgardeo/auth-react'
import { mcpServers } from '../config'
import { mcpClientManager } from '../utils/mcpClient'
import LogsViewer from './LogsViewer'
import './MCPServerControls.css'

function MCPServerControls() {
  const [showLogs, setShowLogs] = useState(false)
  const [activeServer, setActiveServer] = useState('library')
  const [selectedTool, setSelectedTool] = useState('')
  const [toolParams, setToolParams] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [availableTools, setAvailableTools] = useState([])
  const [isLoadingTools, setIsLoadingTools] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState({
    library: false,
    workspace: false
  })
  const [isAuthReady, setIsAuthReady] = useState(false)

  const { getAccessToken } = useAuthContext()
  const currentServer = mcpServers[activeServer]

  // Set auth token on mount and when it changes
  useEffect(() => {
    const setToken = async () => {
      try {
        const token = await getAccessToken()
        mcpClientManager.setAuthToken(token)
        setIsAuthReady(true)
      } catch (err) {
        console.error('Error getting access token:', err)
        setIsAuthReady(false)
      }
    }
    setToken()
  }, [getAccessToken])

  // Load available tools when server changes and auth is ready
  useEffect(() => {
    if (isAuthReady) {
      loadAvailableTools()
    }
  }, [activeServer, isAuthReady])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mcpClientManager.disconnectAll()
    }
  }, [])

  const loadAvailableTools = async () => {
    setIsLoadingTools(true)
    setError(null)

    try {
      const tools = await mcpClientManager.listTools(currentServer.url)
      setAvailableTools(tools)
      setConnectionStatus(prev => ({
        ...prev,
        [activeServer]: true
      }))
    } catch (err) {
      console.error('Error loading tools:', err)
      setError({
        message: 'Failed to connect to MCP server',
        details: `Could not load tools from ${currentServer.name}. Please ensure the server is running on ${currentServer.url}`
      })
      setAvailableTools([])
      setConnectionStatus(prev => ({
        ...prev,
        [activeServer]: false
      }))
    } finally {
      setIsLoadingTools(false)
    }
  }

  const handleToolChange = (toolId) => {
    setSelectedTool(toolId)
    setToolParams({})
    setResult(null)
    setError(null)
  }

  const handleParamChange = (paramName, value, paramType) => {
    // Convert to appropriate type based on input type
    let parsedValue = value;
    if (paramType === 'number') {
      parsedValue = value === '' ? 0 : Number(value);
    }

    setToolParams(prev => ({
      ...prev,
      [paramName]: parsedValue
    }))
  }

  const handleExecute = async () => {
    if (!selectedTool) return

    if (!isAuthReady) {
      setError({
        message: 'Authentication not ready',
        details: 'Please wait for authentication to complete before executing tools.'
      })
      return
    }

    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      // Call the tool using MCP SDK
      const response = await mcpClientManager.callTool(
        currentServer.url,
        selectedTool,
        toolParams
      )

      // Extract content from MCP response
      let resultData = response;

      // If the response has content array, extract the text
      if (response.content && Array.isArray(response.content)) {
        resultData = response.content.map(item => {
          if (item.type === 'text') {
            try {
              // Try to parse as JSON if possible
              return JSON.parse(item.text);
            } catch {
              return item.text;
            }
          }
          return item;
        });

        // If only one item, unwrap it
        if (resultData.length === 1) {
          resultData = resultData[0];
        }
      }

      setResult(resultData)
    } catch (err) {
      console.error('Error calling MCP tool:', err)
      setError({
        message: err.message || 'Failed to execute tool',
        details: `Error executing ${selectedTool} on ${currentServer.name}`
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getToolParameters = (toolId) => {
    // Define parameters for each tool
    const toolParameters = {
      search_library_resources: [
        { name: 'query', label: 'Search Query', type: 'text', placeholder: 'e.g., Artificial Intelligence' },
        { name: 'type', label: 'Resource Type', type: 'text', placeholder: 'e.g., Book, Journal' },
        { name: 'subject', label: 'Subject', type: 'text', placeholder: 'e.g., Computer Science' }
      ],
      get_resource_availability: [
        { name: 'resource_id', label: 'Resource ID', type: 'text', placeholder: 'e.g., LIB-001' }
      ],
      get_student_projects: [
        { name: 'student_id', label: 'Student ID', type: 'text', placeholder: 'e.g., Alice' },
        { name: 'course_id', label: 'Course ID', type: 'text', placeholder: 'e.g., CS-401' },
        { name: 'status', label: 'Project Status', type: 'text', placeholder: 'e.g., In Progress' }
      ],
      get_collaboration_status: [
        { name: 'project_id', label: 'Project ID', type: 'text', placeholder: 'e.g., PROJ-101' }
      ]
    }

    return toolParameters[toolId] || []
  }

  // If viewing logs, show the logs viewer component
  if (showLogs) {
    return (
      <LogsViewer
        serverUrl={currentServer.url}
        serverName={currentServer.name}
        onClose={() => setShowLogs(false)}
      />
    )
  }

  return (
    <div className="mcp-server-controls">
      <div className="mcp-header">
        <Server size={24} className="mcp-icon" />
        <div>
          <h2 className="mcp-title">University Resources</h2>
          <p className="mcp-subtitle">Direct access to library resources and student workspace</p>
        </div>
        <button
          className="btn-refresh"
          onClick={loadAvailableTools}
          disabled={isLoadingTools}
          title="Refresh tools"
        >
          <RefreshCw size={18} className={isLoadingTools ? 'spinning' : ''} />
        </button>
      </div>

      {/* Connection Status */}
      <div className="connection-status">
        <div className={`status-indicator ${connectionStatus[activeServer] ? 'connected' : 'disconnected'}`}>
          <div className="status-dot"></div>
          <span className="status-text">
            {connectionStatus[activeServer] ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Server Selector */}
      <div className="server-selector">
        <button
          className={`server-tab ${activeServer === 'library' ? 'active' : ''}`}
          onClick={() => {
            setActiveServer('library')
            setSelectedTool('')
            setToolParams({})
            setResult(null)
            setError(null)
          }}
        >
          <Database size={18} />
          <div className="server-tab-content">
            <span className="server-tab-name">Research Library</span>
            <span className="server-tab-desc">{mcpServers.library.description}</span>
          </div>
        </button>
        <button
          className="btn-view-logs"
          onClick={() => {
            setActiveServer('library')
            setShowLogs(true)
          }}
          title="View authentication and activity logs"
        >
          <FileText size={16} />
          Logs
        </button>
        <button
          className={`server-tab ${activeServer === 'workspace' ? 'active' : ''}`}
          onClick={() => {
            setActiveServer('workspace')
            setSelectedTool('')
            setToolParams({})
            setResult(null)
            setError(null)
          }}
        >
          <Activity size={18} />
          <div className="server-tab-content">
            <span className="server-tab-name">Student Workspace</span>
            <span className="server-tab-desc">{mcpServers.workspace.description}</span>
          </div>
        </button>
        <button
          className="btn-view-logs"
          onClick={() => {
            setActiveServer('workspace')
            setShowLogs(true)
          }}
          title="View authentication and activity logs"
        >
          <FileText size={16} />
          Logs
        </button>
      </div>

      {/* Tool Selection */}
      <div className="tool-selection">
        <label htmlFor="tool-select" className="tool-label">
          Select Data Query {isLoadingTools && <span className="loading-text">(Loading...)</span>}
          {!isAuthReady && <span className="loading-text">(Authenticating...)</span>}
        </label>
        <select
          id="tool-select"
          className="tool-select"
          value={selectedTool}
          onChange={(e) => handleToolChange(e.target.value)}
          disabled={isLoading || isLoadingTools || !isAuthReady}
        >
          <option value="">-- Choose a tool --</option>
          {/* Use tools from MCP server if available, otherwise fall back to config */}
          {(availableTools.length > 0 ? availableTools : currentServer.tools).map((tool) => (
            <option key={tool.id || tool.name} value={tool.name || tool.id}>
              {tool.name || tool.id}
              {tool.description && ` - ${tool.description}`}
            </option>
          ))}
        </select>
        {availableTools.length > 0 && (
          <div className="tool-count">
            {availableTools.length} tool{availableTools.length !== 1 ? 's' : ''} available
          </div>
        )}
      </div>

      {/* Tool Parameters */}
      {selectedTool && (
        <div className="tool-parameters">
          <h3 className="params-title">Parameters</h3>
          {getToolParameters(selectedTool).map((param) => (
            <div key={param.name} className="param-group">
              <label htmlFor={param.name} className="param-label">
                {param.label}
              </label>
              <input
                id={param.name}
                type={param.type}
                className="param-input"
                placeholder={param.placeholder}
                value={toolParams[param.name] || ''}
                onChange={(e) => handleParamChange(param.name, e.target.value, param.type)}
                disabled={isLoading}
              />
            </div>
          ))}

          <button
            className="btn btn-primary btn-execute"
            onClick={handleExecute}
            disabled={isLoading || !isAuthReady}
          >
            {isLoading ? (
              <>
                <div className="spinner" style={{ width: '20px', height: '20px' }}>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </div>
                Executing...
              </>
            ) : (
              <>
                <PlayCircle size={20} />
                Run Query
              </>
            )}
          </button>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mcp-error">
          <div className="error-title">Error</div>
          <div className="error-message">{error.message}</div>
          <div className="error-details">{error.details}</div>
        </div>
      )}

      {/* Results Display */}
      {result && (
        <div className="mcp-result">
          <div className="result-header">
            <h3 className="result-title">Result</h3>
            <button
              className="btn-close-result"
              onClick={() => setResult(null)}
              title="Close result"
            >
              <X size={16} />
            </button>
          </div>
          <pre className="result-content">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

export default MCPServerControls
