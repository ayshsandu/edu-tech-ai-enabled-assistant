"""Node for querying the Research Library MCP server."""

import logging
import os
from datetime import datetime
from ..state import CourseAssistantState, AuditEntry
from ..mcp_client import MCPClient

logger = logging.getLogger(__name__)


def query_demographics(state: CourseAssistantState) -> CourseAssistantState:
    """
    Query the Research Library MCP server for relevant resources.
    
    Args:
        state: Current agent state
        
    Returns:
        Updated state with library resources data
    """
    logger.info("Querying research library server")
    
    course_query = state.get("course_query")
    bearer_token = state.get("bearer_token")
    
    if not course_query:
        logger.error("No course query found in state")
        return {
            **state,
            "error_message": "No course query to process",
            "iteration_count": state.get("iteration_count", 0) + 1
        }
    
    # Get library server URL from environment
    library_url = os.getenv("LIBRARY_SERVER_URL", "http://localhost:4001/mcp")
    
    resources = []
    total_count = 0
    audit_entries = []
    
    try:
        # Initialize MCP client
        client = MCPClient(library_url, bearer_token)
        
        # Build search parameters from parsed query
        search_params = {}
        
        # Add search keywords if available
        if course_query.get("search_keywords"):
            search_params["query"] = " ".join(course_query["search_keywords"])
        
        # Add subject if available
        if course_query.get("subject"):
            search_params["subject"] = course_query["subject"]
        
        # Add resource type if specified
        if course_query.get("resource_type"):
            search_params["type"] = course_query["resource_type"]
        
        logger.info(f"Searching library with params: {search_params}")
        
        # Call search_library_resources tool
        try:
            result = client.call_tool("search_library_resources", search_params)
            
            if result and isinstance(result, dict):
                resources = result.get("resources", [])
                total_count = result.get("total_count", len(resources))
                
                logger.info(f"Found {total_count} library resources")
                
                audit_entries.append({
                    "timestamp": datetime.utcnow().isoformat(),
                    "node": "query_library",
                    "action": "Search library resources",
                    "server": library_url,
                    "tool": "search_library_resources",
                    "parameters": search_params,
                    "results_summary": f"Found {total_count} resources"
                })
            
        except Exception as e:
            logger.error(f"Error searching library: {e}")
            audit_entries.append({
                "timestamp": datetime.utcnow().isoformat(),
                "node": "query_library",
                "action": "Search library resources",
                "server": library_url,
                "tool": "search_library_resources",
                "parameters": search_params,
                "results_summary": f"ERROR: {str(e)}"
            })
        
        # Close client
        client.close()
        
        logger.info(f"Library query complete: {total_count} resources")
        
        # Update state
        return {
            **state,
            "library_resources": {
                "resources": resources,
                "total_count": total_count
            },
            "audit_trail": state.get("audit_trail", []) + audit_entries,
            "iteration_count": state.get("iteration_count", 0) + 1
        }
        
    except Exception as e:
        logger.error(f"Error querying library server: {e}")
        
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "query_library",
            "action": "Query library server",
            "server": library_url,
            "tool": None,
            "parameters": None,
            "results_summary": f"ERROR: {str(e)}"
        }
        
        return {
            **state,
            "library_resources": {
                "resources": [],
                "total_count": 0
            },
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
