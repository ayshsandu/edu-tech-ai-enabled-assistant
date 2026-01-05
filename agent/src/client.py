"""MCP Client utility class for testing and interacting with MCP servers."""

import asyncio
import logging
from typing import Any, Dict, List, Optional
from langchain_mcp_adapters.client import MultiServerMCPClient

logger = logging.getLogger(__name__)


class MCPClientTester:
    """Utility class for testing and interacting with MCP servers using LangChain MCP adapters."""

    def __init__(
        self,
        library_url: str = "http://localhost:4001/mcp",
        workspace_url: str = "http://localhost:4002/mcp"
    ):
        """
        Initialize MCP client tester.

        Args:
            library_url: URL of research library MCP server
            workspace_url: URL of student workspace MCP server
        """
        self.library_url = library_url
        self.workspace_url = workspace_url
        self.client = None
        self.tools = []

    async def initialize(self) -> None:
        """Initialize the MCP client and load tools."""
        print("🔄 Initializing MCP client connection...")

        self.client = MultiServerMCPClient({
            "library": {
                "url": self.library_url,
                "transport": "streamable_http",
            },
            "workspace": {
                "url": self.workspace_url,
                "transport": "streamable_http",
            }
        })

        try:
            self.tools = await self.client.get_tools()
            print(f"✅ Successfully loaded {len(self.tools)} tools from MCP servers")

            for tool in self.tools:
                print(f"  - {tool.name}: {tool.description}")

        except Exception as e:
            print(f"❌ Error initializing MCP client: {e}")
            raise

    async def call_tool(self, tool_name: str, parameters: Dict[str, Any]) -> Any:
        """
        Call a specific tool by name with given parameters.

        Args:
            tool_name: Name of the tool to call
            parameters: Parameters to pass to the tool

        Returns:
            Tool execution result
        """
        if not self.tools:
            await self.initialize()

        # Find the tool
        tool = None
        for t in self.tools:
            if t.name == tool_name:
                tool = t
                break

        if not tool:
            available_tools = [t.name for t in self.tools]
            raise ValueError(f"Tool '{tool_name}' not found. Available tools: {available_tools}")

        print(f"\n🧪 Calling tool: {tool_name}")
        print(f"Description: {tool.description}")
        print(f"Parameters: {parameters}")

        try:
            result = await tool.ainvoke(parameters)
            print("✅ Tool execution successful!")
            return result
        except Exception as e:
            print(f"❌ Tool execution failed: {e}")
            raise

    async def list_available_tools(self) -> List[str]:
        """List all available tool names."""
        if not self.tools:
            await self.initialize()
        return [tool.name for tool in self.tools]

    async def test_search_library(self, query: str = "AI", subject: str = "Computer Science") -> Dict[str, Any]:
        """Test the search_library_resources tool with default parameters."""
        params = {
            "query": query,
            "subject": subject
        }
        return await self.call_tool("search_library_resources", params)

    async def test_get_projects(self, student_id: str = "Alice") -> Dict[str, Any]:
        """Test the get_student_projects tool."""
        params = {
            "student_id": student_id
        }
        return await self.call_tool("get_student_projects", params)


async def main():
    """Main function for testing the MCP client."""
    print("Testing MCP Client Utility Class")
    print("=" * 50)

    tester = MCPClientTester()

    try:
        # Initialize and list tools
        await tester.initialize()

        # Test search_library_resources tool
        print("\n" + "=" * 50)
        print("Testing search_library_resources tool...")
        library_result = await tester.test_search_library()
        print(f"Library result type: {type(library_result)}")
        if isinstance(library_result, dict):
            print("Resources found:", library_result.get("total_count", 0))
            # Show first resource if available
            resources = library_result.get("resources", [])
            if resources:
                print(f"First resource: {resources[0].get('title', 'Unknown')}")
        else:
            print("Library result:", str(library_result)[:200] + "..." if len(str(library_result)) > 200 else str(library_result))

        # Test get_student_projects tool
        print("\n" + "=" * 50)
        print("Testing get_student_projects tool...")
        projects_result = await tester.test_get_projects()
        print(f"Projects result type: {type(projects_result)}")
        if isinstance(projects_result, dict):
            projects = projects_result.get("projects", [])
            print(f"Student projects found: {len(projects)}")
            if projects:
                print(f"First project: {projects[0].get('project_name', 'Unknown')}")
        else:
            print("Projects result:", str(projects_result)[:200] + "..." if len(str(projects_result)) > 200 else str(projects_result))

    except Exception as e:
        print(f"❌ Test failed: {e}")
        return 1

    print("\n" + "=" * 50)
    print("✅ All tests completed successfully!")
    return 0


if __name__ == "__main__":
    exit_code = asyncio.run(main())