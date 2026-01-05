"""Node for parsing educational queries from user requests."""

import logging
from datetime import datetime
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage
from ..state import CourseAssistantState, AuditEntry
import json

logger = logging.getLogger(__name__)


PARSE_QUERY_PROMPT = """You are an intelligent course assistant. Extract structured information from the user's educational query.

Extract the following information:
- subject: The academic subject (e.g., "Computer Science", "History", "Physics")
- course_id: Specific course code if mentioned (e.g., "CS-401", "HIST-200")
- student_id: Student identifier if mentioned (e.g., "Alice", "Bob")
- resource_type: Type of resource needed (e.g., "Book", "Journal", "Article")
- project_name: Project name if asking about project status
- search_keywords: List of keywords for library search

Return ONLY valid JSON with these fields. Use null for fields not mentioned in the query.

Example query: "Find resources for my History assignment on the Internet"

Example output:
{{
  "subject": "History",
  "course_id": null,
  "student_id": null,
  "resource_type": null,
  "project_name": null,
  "search_keywords": ["Internet", "History"]
}}

User query: {query}

Return ONLY the JSON object, no other text."""


def parse_requirements(state: CourseAssistantState) -> CourseAssistantState:
    """
    Parse educational query from user request using LLM.
    
    Args:
        state: Current agent state
        
    Returns:
        Updated state with parsed query
    """
    logger.info("Parsing educational query from user request")
    
    user_query = state["user_query"]
    
    # Initialize LLM
    llm = ChatGoogleGenerativeAI(
        model="gemini-2.0-flash-exp",
        temperature=0
    )
    
    # Create prompt
    prompt = PARSE_QUERY_PROMPT.format(query=user_query)
    
    try:
        # Call LLM
        messages = [
            SystemMessage(content="You are an educational query parser. Return only valid JSON."),
            HumanMessage(content=prompt)
        ]
        
        response = llm.invoke(messages)
        response_text = response.content
        
        logger.info(f"LLM response received for query parsing: {response_text}")
        
        # Parse JSON response
        # Handle potential markdown code blocks
        if "```json" in response_text:
            response_text = response_text.split("```json")[1].split("```")[0].strip()
        elif "```" in response_text:
            response_text = response_text.split("```")[1].split("```")[0].strip()
        
        parsed_query = json.loads(response_text)
        
        logger.info(f"Parsed query: {parsed_query}")
        
        # Create audit entry
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "parse_query",
            "action": "Parse educational query",
            "server": None,
            "tool": None,
            "parameters": {"query": user_query},
            "results_summary": f"Extracted {len([k for k, v in parsed_query.items() if v is not None])} fields"
        }
        
        # Update state
        return {
            **state,
            "course_query": parsed_query,
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
        
    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse JSON from LLM response: {e}")
        logger.error(f"Response was: {response_text}")
        
        # Create error audit entry
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "parse_query",
            "action": "Parse educational query",
            "server": None,
            "tool": None,
            "parameters": {"query": user_query},
            "results_summary": f"ERROR: Failed to parse JSON - {str(e)}"
        }
        
        return {
            **state,
            "error_message": f"Failed to parse query: {str(e)}",
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
    
    except Exception as e:
        logger.error(f"Error parsing query: {e}")
        
        # Create error audit entry
        audit_entry: AuditEntry = {
            "timestamp": datetime.utcnow().isoformat(),
            "node": "parse_query",
            "action": "Parse educational query",
            "server": None,
            "tool": None,
            "parameters": {"query": user_query},
            "results_summary": f"ERROR: {str(e)}"
        }
        
        return {
            **state,
            "error_message": f"Error parsing query: {str(e)}",
            "audit_trail": state.get("audit_trail", []) + [audit_entry],
            "iteration_count": state.get("iteration_count", 0) + 1
        }
