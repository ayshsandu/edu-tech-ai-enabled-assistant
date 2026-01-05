"""Intelligent Course Assistant Agent using LangGraph."""

import logging
from typing import Optional
from langgraph.graph import StateGraph, END
from .state import CourseAssistantState
from .nodes import (
    parse_query,
    query_library,
    query_workspace,
    analyze_and_respond,
    generate_report,
)

logger = logging.getLogger(__name__)


def create_agent() -> StateGraph:
    """
    Create the Intelligent Course Assistant Agent graph.
    
    Returns:
        Compiled LangGraph workflow
    """
    logger.info("Creating Intelligent Course Assistant Agent")
    
    # Create workflow
    workflow = StateGraph(CourseAssistantState)
    
    # Add nodes
    workflow.add_node("parse_query", parse_query)
    workflow.add_node("query_library", query_library)
    workflow.add_node("query_workspace", query_workspace)
    workflow.add_node("analyze_and_respond", analyze_and_respond)
    
    # Set entry point
    workflow.set_entry_point("parse_query")
    
    # Add edges (linear flow)
    workflow.add_edge("parse_query", "query_library")
    workflow.add_edge("query_library", "query_workspace")
    workflow.add_edge("query_workspace", "analyze_and_respond")
    workflow.add_edge("analyze_and_respond", END)
    
    # Compile workflow
    app = workflow.compile()
    
    logger.info("Agent workflow created successfully")
    
    return app


def run_agent(user_query: str, bearer_token: Optional[str] = None) -> CourseAssistantState:
    """
    Run the agent with a user query.
    
    Args:
        user_query: User's educational query
        bearer_token: Optional bearer token for MCP server authentication
        
    Returns:
        Final state with recommendations
    """
    logger.info(f"Running agent with query: {user_query} and bearer token: {'present' if bearer_token else 'not provided'}")
    
    # Create agent
    app = create_agent()
    
    # Initial state
    initial_state: CourseAssistantState = {
        "user_query": user_query,
        "bearer_token": bearer_token,
        "course_query": None,
        "library_resources": None,
        "student_workspace": None,
        "recommended_resources": [],
        "projects_summary": "",
        "analysis_summary": "",
        "audit_trail": [],
        "error_message": None,
        "iteration_count": 0,
    }
    
    # Run workflow
    final_state = app.invoke(initial_state)
    
    logger.info("Agent execution complete")
    
    return final_state


async def run_agent_async(user_query: str, bearer_token: Optional[str] = None) -> CourseAssistantState:
    """
    Run the agent asynchronously with a user query.
    
    Args:
        user_query: User's educational query
        bearer_token: Optional bearer token for MCP server authentication
        
    Returns:
        Final state with recommendations
    """
    logger.info(f"Running agent asynchronously with query: {user_query}")
    
    # Create agent
    app = create_agent()
    
    # Initial state
    initial_state: CourseAssistantState = {
        "user_query": user_query,
        "bearer_token": bearer_token,
        "course_query": None,
        "library_resources": None,
        "student_workspace": None,
        "recommended_resources": [],
        "projects_summary": "",
        "analysis_summary": "",
        "audit_trail": [],
        "error_message": None,
        "iteration_count": 0,
    }
    
    # Run workflow asynchronously
    final_state = await app.ainvoke(initial_state)
    
    logger.info("Agent execution complete")
    
    return final_state
