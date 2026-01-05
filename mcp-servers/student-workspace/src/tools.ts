import { z } from "zod";
import {
  GetStudentProjectsParams,
  GetCollaborationStatusParams,
} from "./types.js";
import { studentProjects, collaborationStatuses } from "./data.js";

// Zod schemas
export const GetStudentProjectsSchema = z.object({
  student_id: z.string().optional().describe("Filter by student ID (e.g., 'Alice')"),
  course_id: z.string().optional().describe("Filter by course ID (e.g., 'CS-401')"),
  status: z.string().optional().describe("Filter by project status (e.g., 'In Progress')"),
});

export const GetCollaborationStatusSchema = z.object({
  project_id: z.string().describe("Project identifier (e.g., 'PROJ-101')"),
});

// Tool implementations
export function getStudentProjects(params: GetStudentProjectsParams) {
  const { student_id, course_id, status } = params;

  const matchingProjects = studentProjects.filter((project) => {
    const studentMatch = !student_id || project.members.includes(student_id);
    const courseMatch = !course_id || project.course_id === course_id;
    const statusMatch = !status || project.status === status;

    return studentMatch && courseMatch && statusMatch;
  });

  return {
    projects: matchingProjects,
    count: matchingProjects.length,
    query: params,
  };
}

export function getCollaborationStatus(params: GetCollaborationStatusParams) {
  const { project_id } = params;

  const status = collaborationStatuses.find((s) => s.project_id === project_id);

  if (!status) {
    throw new Error(`Collaboration status not found for project: ${project_id}`);
  }

  return status;
}