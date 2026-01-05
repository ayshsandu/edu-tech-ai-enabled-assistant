import { StudentProject, CollaborationStatus } from "./types.js";

export const studentProjects: StudentProject[] = [
  {
    project_id: "PROJ-101",
    project_name: "AI Ethics Case Study",
    course_id: "CS-401",
    description: "Analyzing bias in facial recognition algorithms.",
    status: "In Progress",
    members: ["Alice", "Bob", "Charlie"],
    deadline: "2023-12-15",
    tasks: {
      total: 10,
      completed: 6,
      pending: 4
    }
  },
  {
    project_id: "PROJ-102",
    project_name: "History of the Internet",
    course_id: "HIST-200",
    description: "Timeline of major internet milestones.",
    status: "Planning",
    members: ["Alice", "David"],
    deadline: "2023-11-30",
    tasks: {
      total: 5,
      completed: 1,
      pending: 4
    }
  },
  {
    project_id: "PROJ-103",
    project_name: "Quantum Algorithms Implementation",
    course_id: "PHYS-305",
    description: "Implementing Grover's algorithm in Qiskit.",
    status: "Review",
    members: ["Bob", "Eve"],
    deadline: "2023-11-20",
    tasks: {
      total: 8,
      completed: 8,
      pending: 0
    }
  }
];

export const collaborationStatuses: CollaborationStatus[] = [
  {
    project_id: "PROJ-101",
    active_collaborators: 2,
    last_activity: "2023-11-27T10:30:00Z",
    next_meeting: "2023-11-29T14:00:00Z",
    shared_files: 12,
    messages_unread: 3
  },
  {
    project_id: "PROJ-102",
    active_collaborators: 1,
    last_activity: "2023-11-26T16:45:00Z",
    shared_files: 2,
    messages_unread: 0
  },
  {
    project_id: "PROJ-103",
    active_collaborators: 0,
    last_activity: "2023-11-20T09:00:00Z",
    shared_files: 5,
    messages_unread: 1
  }
];