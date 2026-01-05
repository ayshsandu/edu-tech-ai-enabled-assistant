// Asgardeo Authentication Configuration
// Update these values with your Asgardeo application details

export const authConfig = {
  // The Client ID of your OIDC application registered in Asgardeo
  clientID: import.meta.env.VITE_AUTH_CLIENT_ID || "Kp3gcfZCdOVmMqas5VnKjZtKYjoa",

  // Asgardeo server's host name along with your organization name
  // Format: https://api.asgardeo.io/t/<org_name>
  baseUrl: import.meta.env.VITE_AUTH_SERVER_BASE_URL || "https://localhost:9443",

  // The URL to redirect to after user login
  signInRedirectURL: import.meta.env.VITE_AUTH_SIGN_IN_REDIRECT_URL || "http://localhost:3000",

  // The URL to redirect to after user logout
  signOutRedirectURL: import.meta.env.VITE_AUTH_SIGN_OUT_REDIRECT_URL || "http://localhost:3000",

  // Requested scopes
  scope: (import.meta.env.VITE_AUTH_SCOPE || "openid,profile,email,query_agent").split(","),

  // Enable PKCE for additional security
  enablePKCE: true,

  // Resource server URLs that should have the access token attached
  resourceServerURLs: (import.meta.env.VITE_AUTH_RESOURCE_SERVER_URLS).split(",")
};

// MCP Server Configuration
export const mcpServers = {
  library: {
    url: import.meta.env.VITE_LIBRARY_SERVER_URL || "http://localhost:4001/mcp",
    name: "Research & Library Resources",
    description: "Provides access to books, journals, and digital assets",
    tools: [
      { id: "search_library_resources", name: "Search Library Resources" },
      { id: "get_resource_availability", name: "Get Resource Availability" }
    ]
  },
  workspace: {
    url: import.meta.env.VITE_WORKSPACE_SERVER_URL || "http://localhost:4002/mcp",
    name: "Student Workspace & Projects",
    description: "Manages student projects and collaboration status",
    tools: [
      { id: "get_student_projects", name: "Get Student Projects" },
      { id: "get_collaboration_status", name: "Get Collaboration Status" }
    ]
  }
};

// Agent API Configuration
export const agentConfig = {
  baseUrl: import.meta.env.VITE_AGENT_URL || "http://localhost:8010",
  queryUrl: (import.meta.env.VITE_AGENT_URL || "http://localhost:8010") + "/api/query"
};
