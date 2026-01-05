import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import {
  SearchLibraryResourcesSchema,
  GetResourceAvailabilitySchema,
  searchLibraryResources,
  getResourceAvailability,
} from "./tools.js";
import { zodToJsonSchema } from "zod-to-json-schema";

export function createServer() {
  const server = new Server(
    {
      name: "research-library-server",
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
        name: "search_library_resources",
        description:
          "Search for library resources (books, journals, digital assets) by query, type, or subject.",
        inputSchema: zodToJsonSchema(SearchLibraryResourcesSchema) as any,
      },
      {
        name: "get_resource_availability",
        description:
          "Check availability of a specific resource by ID, including digital access links and physical location.",
        inputSchema: zodToJsonSchema(GetResourceAvailabilitySchema) as any,
      },
    ];

    return { tools };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      switch (name) {
        case "search_library_resources": {
          const params = SearchLibraryResourcesSchema.parse(args);
          const result = searchLibraryResources(params);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(result, null, 2),
              },
            ],
          };
        }

        case "get_resource_availability": {
          const params = GetResourceAvailabilitySchema.parse(args);
          const result = getResourceAvailability(params);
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
