import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import {
  GetStudentProjectsSchema,
  GetCollaborationStatusSchema,
  getStudentProjects,
  getCollaborationStatus,
} from "./tools.js";
import { zodToJsonSchema } from "zod-to-json-schema";

export function createServer() {
  const server = new Server(
    {
      name: "student-workspace-server",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    const tools: Tool[] = [
      {
        name: "get_student_projects",
        description:
          "Get a list of student projects filtered by student, course, or status.",
        inputSchema: zodToJsonSchema(GetStudentProjectsSchema) as any,
      },
      {
        name: "get_collaboration_status",
        description:
          "Get collaboration details for a specific project, including active collaborators and unread messages.",
        inputSchema: zodToJsonSchema(GetCollaborationStatusSchema) as any,
      },
    ];

    return { tools };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "get_student_projects": {
          const params = GetStudentProjectsSchema.parse(args);
          const result = getStudentProjects(params);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(result, null, 2),
              },
            ],
          };
        }

        case "get_collaboration_status": {
          const params = GetCollaborationStatusSchema.parse(args);
          const result = getCollaborationStatus(params);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(result, null, 2),
              },
            ],
          };
        }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    } catch (error) {
      if (error instanceof Error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
      throw error;
    }
  });

  return server;
}