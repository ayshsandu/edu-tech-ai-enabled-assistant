"""Node for analyzing library resources and student projects to generate responses."""

import logging
from datetime import datetime
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage
from ..state import CourseAssistantState, AuditEntry
import json

logger = logging.getLogger(__name__)


ANALYZE_PROMPT = """You are an intelligent course assistant helping students with their coursework and projects.

Based on the user's query and the data retrieved from university systems, provide a helpful, comprehensive response.

User Query: {query}

Library Resources Found: {resources_count} resources
{resources_summary}

Student Projects Found: {projects_count} projects
{projects_summary}

Provide a clear, helpful response that:
1. Directly answers the user's question
2. Highlights the most relevant resources or project information
3. Provides actionable next steps if applicable
4. Is friendly and encouraging

Keep the response concise but informative."""


def analyze_and_rank(state: CourseAssistantState) -> CourseAssistantState:
    """
    Analyze library resources and student projects to generate a helpful response.
    
    Args:
        state: Current agent state
        
    Returns:
        Updated state with analysis and recommendations
    """
    logger.info("Analyzing data and generating response")
    
    user_query = state.get("user_query", "")
    library_resources = state.get("library_resources", {})
    student_workspace = state.get("student_workspace", {})
    
    # Check if we have any data
    resources = library_resources.get("resources", [])
    projects = student_workspace.get("projects", [])
    collaboration_status = student_workspace.get("collaboration_status", [])
    
    if not resources and not projects:
        logger.warning("No data available for analysis")
        
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "analyze_and_respond",
            "action": "Analyze and generate response",
            "server": None,
            "tool": None,
            "parameters": None,
            "results_summary": "No data available"
        }
        
        return {
            **state,
            "analysis_summary": "I couldn't find any relevant resources or project information for your query. Please try rephrasing your question or contact your instructor for assistance.",
            "recommended_resources": [],
            "projects_summary": "",
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
    
    # Prepare summaries for LLM
    resources_summary = ""
    if resources:
        resources_summary = "Available Resources:\n"
        for i, resource in enumerate(resources[:5], 1):  # Limit to top 5
            resources_summary += f"{i}. {resource.get('title', 'Unknown')} by {resource.get('author', 'Unknown')}\n"
            resources_summary += f"   Type: {resource.get('type', 'Unknown')}, Subject: {resource.get('subject', 'Unknown')}\n"
            avail = resource.get('availability', {})
            if avail.get('is_digital'):
                resources_summary += f"   Available: Digital access\n"
            else:
                resources_summary += f"   Available: {avail.get('available_copies', 0)}/{avail.get('total_copies', 0)} copies\n"
    
    projects_summary = ""
    if projects:
        projects_summary = "Your Projects:\n"
        for i, project in enumerate(projects, 1):
            projects_summary += f"{i}. {project.get('project_name', 'Unknown')} ({project.get('course_id', 'Unknown')})\n"
            projects_summary += f"   Status: {project.get('status', 'Unknown')}\n"
            projects_summary += f"   Due: {project.get('due_date', 'Not specified')}\n"
            if project.get('tasks'):
                tasks = project['tasks']
                if isinstance(tasks, dict):
                    completed = tasks.get('completed', 0)
                    total = tasks.get('total', 0)
                    projects_summary += f"   Progress: {completed}/{total} tasks completed\n"
                elif isinstance(tasks, list):
                    completed = sum(1 for t in tasks if isinstance(t, dict) and t.get('completed'))
                    projects_summary += f"   Progress: {completed}/{len(tasks)} tasks completed\n"
    
    if collaboration_status:
        projects_summary += "\nCollaboration Details:\n"
        for collab in collaboration_status:
            projects_summary += f"- {collab.get('project_name', 'Unknown')}: {len(collab.get('members', []))} members\n"
            if collab.get('last_activity'):
                projects_summary += f"  Last activity: {collab['last_activity']}\n"
    
    # Initialize LLM
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.0-flash-exp",
        temperature=0.3
    )
    
    # Create prompt
    prompt = ANALYZE_PROMPT.format(
        query=user_query,
        resources_count=len(resources),
        resources_summary=resources_summary if resources_summary else "No resources found.",
        projects_count=len(projects),
        projects_summary=projects_summary if projects_summary else "No projects found."
    )
    
    try:
        # Call LLM
        messages = [
            SystemMessage(content="You are a helpful course assistant. Provide clear, actionable responses."),
            HumanMessage(content=prompt)
        ]
        
        response = llm.invoke(messages)
        analysis_summary = response.content
        
        logger.info(f"Generated analysis response ({len(analysis_summary)} chars)")
        
        # Create recommended resources list
        recommended_resources = []
        for i, resource in enumerate(resources[:5], 1):
            recommended_resources.append({
                "rank": i,
                "resource_id": resource.get("resource_id", f"RES-{i}"),
                "title": resource.get("title", "Unknown"),
                "relevance_score": 1.0 - (i * 0.1),  # Simple scoring
                "reasoning": f"Relevant to {resource.get('subject', 'your query')}",
                "availability": resource.get("availability", {})
            })
        
        # Create projects summary
        projects_text = ""
        if projects:
            projects_text = f"Found {len(projects)} project(s). "
            if collaboration_status:
                projects_text += f"Collaboration details available for {len(collaboration_status)} project(s)."
        
        # Create audit entry
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "analyze_and_respond",
            "action": "Analyze and generate response",
            "server": None,
            "tool": None,
            "parameters": {
                "resources_count": len(resources),
                "projects_count": len(projects)
            },
            "results_summary": f"Generated response with {len(recommended_resources)} resource recommendations"
        }
        
        # Update state
        return {
            **state,
            "analysis_summary": analysis_summary,
            "recommended_resources": recommended_resources,
            "projects_summary": projects_text,
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
        
    except Exception as e:
        logger.error(f"Error generating analysis: {e}")
        
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "analyze_and_respond",
            "action": "Analyze and generate response",
            "server": None,
            "tool": None,
            "parameters": None,
            "results_summary": f"ERROR: {str(e)}"
        }
        
        return {
            **state,
            "error_message": f"Error generating response: {str(e)}",
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
