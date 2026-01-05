"""State definitions for the Intelligent Course Assistant Agent."""

from typing import TypedDict, Optional, Any
from datetime import datetime


class CourseQuery(TypedDict, total=False):
    """Structured course query extracted from user request."""
    subject: Optional[str]
    course_id: Optional[str]
    student_id: Optional[str]
    resource_type: Optional[str]
    project_name: Optional[str]
    search_keywords: Optional[list[str]]


class LibraryResourcesData(TypedDict, total=False):
    """Data from library resources MCP server."""
    resources: list[dict[str, Any]]
    total_count: int


class StudentWorkspaceData(TypedDict, total=False):
    """Data from student workspace MCP server."""
    projects: list[dict[str, Any]]
    collaboration_status: list[dict[str, Any]]
    total_count: int


class ResourceRecommendation(TypedDict):
    """A single resource recommendation."""
    rank: int
    resource_id: str
    title: str
    relevance_score: float
    reasoning: str
    availability: dict[str, Any]


class AuditEntry(TypedDict):
    """Single audit trail entry."""
    timestamp: str
    node: str
    action: str
    server: Optional[str]
    tool: Optional[str]
    parameters: Optional[dict[str, Any]]
    results_summary: Optional[str]


class CourseAssistantState(TypedDict):
    """Complete state for the course assistant agent."""
    
    # Input
    user_query: str
    bearer_token: Optional[str]
    
    # Parsed query
    course_query: Optional[CourseQuery]
    
    # MCP server data
    library_resources: Optional[LibraryResourcesData]
    student_workspace: Optional[StudentWorkspaceData]
    
    # Analysis results
    recommended_resources: list[ResourceRecommendation]
    projects_summary: str
    analysis_summary: str
    
    # Metadata
    audit_trail: list[AuditEntry]
    error_message: Optional[str]
    iteration_count: int


# Backward compatibility aliases for old node implementations
TrialSiteSelectionState = CourseAssistantState
TrialRequirements = CourseQuery
PatientDemographicsData = LibraryResourcesData
SitePerformanceData = StudentWorkspaceData
SiteRecommendation = ResourceRecommendation
