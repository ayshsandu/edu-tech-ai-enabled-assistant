"""Node for querying the Student Workspace MCP server."""

import logging
import os
from datetime import datetime
from ..state import CourseAssistantState, AuditEntry
from ..mcp_client import MCPClient

logger = logging.getLogger(__name__)


def query_performance(state: CourseAssistantState) -> CourseAssistantState:
    """
    Query the Student Workspace MCP server for project and collaboration data.
    
    Args:
        state: Current agent state
        
    Returns:
        Updated state with student workspace data
    """
    logger.info("Querying student workspace server")
    
    course_query = state.get("course_query")
    bearer_token = state.get("bearer_token")
    
    if not course_query:
        logger.error("No course query found in state")
        return {
            **state,
            "error_message": "No course query to process",
            "iteration_count": state.get("iteration_count", 0) + 1
        }
    
    # Get workspace server URL from environment
    workspace_url = os.getenv("WORKSPACE_SERVER_URL", "http://localhost:4002/mcp")
    
    projects = []
    collaboration_status = []
    total_count = 0
    audit_entries = []
    
    try:
        # Initialize MCP client
        client = MCPClient(workspace_url, bearer_token)
        
        # Build search parameters from parsed query
        search_params = {}
        
        # Add student ID if available
        if course_query.get("student_id"):
            search_params["student_id"] = course_query["student_id"]
        
        # Add course ID if available
        if course_query.get("course_id"):
            search_params["course_id"] = course_query["course_id"]
        
        logger.info(f"Searching student projects with params: {search_params}")
        
        # Call get_student_projects tool
        try:
            result = client.call_tool("get_student_projects", search_params)
            
            if result and isinstance(result, dict):
                projects = result.get("projects", [])
                total_count = result.get("total_count", len(projects))
                
                logger.info(f"Found {total_count} student projects")
                
                audit_entries.append({
                    "timestamp": datetime.utcnow().isoformat(),
                    "node": "query_workspace",
                    "action": "Get student projects",
                    "server": workspace_url,
                    "tool": "get_student_projects",
                    "parameters": search_params,
                    "results_summary": f"Found {total_count} projects"
                })
                
                # If we found projects and user asked about collaboration, get collaboration status
                if projects and course_query.get("project_name"):
                    for project in projects:
                        if course_query["project_name"].lower() in project.get("project_name", "").lower():
                            try:
                                collab_result = client.call_tool("get_collaboration_status", {
                                    "project_id": project.get("project_id")
                                })
                                if collab_result:
                                    collaboration_status.append(collab_result)
                                    
                                    audit_entries.append({
                                        "timestamp": datetime.utcnow().isoformat(),
                                        "node": "query_workspace",
                                        "action": "Get collaboration status",
                                        "server": workspace_url,
                                        "tool": "get_collaboration_status",
                                        "parameters": {"project_id": project.get("project_id")},
                                        "results_summary": f"Retrieved collaboration status for {project.get('project_name')}"
                                    })
                            except Exception as e:
                                logger.error(f"Error getting collaboration status: {e}")
            
        except Exception as e:
            logger.error(f"Error searching projects: {e}")
            audit_entries.append({
                "timestamp": datetime.utcnow().isoformat(),
                "node": "query_workspace",
                "action": "Get student projects",
                "server": workspace_url,
                "tool": "get_student_projects",
                "parameters": search_params,
                "results_summary": f"ERROR: {str(e)}"
            })
        
        # Close client
        client.close()
        
        logger.info(f"Workspace query complete: {total_count} projects, {len(collaboration_status)} collaboration statuses")
        
        # Update state
        return {
            **state,
            "student_workspace": {
                "projects": projects,
                "collaboration_status": collaboration_status,
                "total_count": total_count
            },
            "audit_trail": state.get("audit_trail", []) + audit_entries,
            "iteration_count": state.get("iteration_count", 0) + 1
        }
        
    except Exception as e:
        logger.error(f"Error querying workspace server: {e}")
        
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "query_workspace",
            "action": "Query workspace server",
            "server": workspace_url,
            "tool": None,
            "parameters": None,
            "results_summary": f"ERROR: {str(e)}"
        }
        
        return {
            **state,
            "student_workspace": {
                "projects": [],
                "collaboration_status": [],
                "total_count": 0
            },
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
