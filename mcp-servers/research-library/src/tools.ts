import { z } from "zod";
import {
  SearchLibraryResourcesParams,
  GetResourceAvailabilityParams,
} from "./types.js";
import { libraryResources } from "./data.js";

// Zod schemas for validation
export const SearchLibraryResourcesSchema = z.object({
  query: z.string().optional().describe("Search query (title, author, or keyword)"),
  type: z.string().optional().describe("Resource type (e.g., 'Book', 'Journal')"),
  subject: z.string().optional().describe("Subject area (e.g., 'Computer Science', 'History')"),
});

export const GetResourceAvailabilitySchema = z.object({
  resource_id: z.string().describe("Resource identifier (e.g., 'LIB-001')"),
});

// Tool implementations
export function searchLibraryResources(params: SearchLibraryResourcesParams) {
  const { query, type, subject } = params;

  const matchingResources = libraryResources.filter((resource) => {
    const queryMatch = !query ||
      resource.title.toLowerCase().includes(query.toLowerCase()) ||
      resource.author.toLowerCase().includes(query.toLowerCase());
    const typeMatch = !type || resource.type.toLowerCase() === type.toLowerCase();
    const subjectMatch = !subject || resource.subject.toLowerCase().includes(subject.toLowerCase());

    return queryMatch && typeMatch && subjectMatch;
  });

  return {
    resources: matchingResources,
    total_count: matchingResources.length,
    query: params,
  };
}

export function getResourceAvailability(params: GetResourceAvailabilityParams) {
  const { resource_id } = params;

  const resource = libraryResources.find((r) => r.resource_id === resource_id);

  if (!resource) {
    throw new Error(`Resource not found: ${resource_id}`);
  }

  return {
    resource_id: resource.resource_id,
    title: resource.title,
    availability: resource.availability,
    next_available_date: resource.availability.available_copies === 0 ? "2023-12-01" : "Now",
    hold_count: resource.availability.available_copies === 0 ? 2 : 0
  };
}
