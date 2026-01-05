export interface StudentProject {
  project_id: string;
  project_name: string;
  course_id: string;
  description: string;
  status: "Planning" | "In Progress" | "Completed" | "Review";
  members: string[];
  deadline: string;
  tasks: {
    total: number;
    completed: number;
    pending: number;
  };
}

export interface CollaborationStatus {
  project_id: string;
  active_collaborators: number;
  last_activity: string;
  next_meeting?: string;
  shared_files: number;
  messages_unread: number;
}

export interface GetStudentProjectsParams {
  student_id?: string;
  course_id?: string;
  status?: string;
}

export interface GetCollaborationStatusParams {
  project_id: string;
}