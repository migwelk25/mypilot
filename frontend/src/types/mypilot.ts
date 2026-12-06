export type ProjectCategory =
  | 'ACADEMIC'
  | 'PERSONAL'
  | 'PROFESSIONAL'
  | 'COLLABORATION'
  | 'OTHER';

export type ProjectStatus =
  | 'TO_PLAN'
  | 'ON_HOLD'
  | 'IN_PROGRESS'
  | 'PAUSED'
  | 'COMPLETED'
  | 'ARCHIVED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export type GoalCategory =
  | 'ACADEMIC'
  | 'PROFESSIONAL'
  | 'TECHNICAL'
  | 'PERSONAL'
  | 'FINANCIAL'
  | 'OTHER';

export type GoalStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'ABANDONED';

export interface ProjectDoc {
  id: string;
  overview?: string | null;
  architecture?: string | null;
  readme?: string | null;
  releases?: string | null;
  githubUrl?: string | null;
  figmaUrl?: string | null;
  liveDemoUrl?: string | null;
  externalDocUrl?: string | null;
  updatedAt: string;
  projectId: string;
}

export interface DevLogEntry {
  id: string;
  title: string;
  content: string;
  entryType: string;
  createdAt: string;
  projectId: string;
}

export interface Project {
  id: string;
  title: string;
  description?: string | null;
  category: ProjectCategory;
  status: ProjectStatus;
  priority: Priority;
  progress: number;
  startDate?: string | null;
  deadline?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  doc?: ProjectDoc | null;
  devLogs?: DevLogEntry[];
  _count?: {
    tasks: number;
    devLogs: number;
  };
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  priority: Priority;
  status: TaskStatus;
  dueDate?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  projectId?: string | null;
  project?: {
    id: string;
    title: string;
    status: ProjectStatus;
  } | null;
}

export interface Milestone {
  id: string;
  title: string;
  isCompleted: boolean;
  dueDate?: string | null;
  order: number;
  createdAt: string;
  goalId: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string | null;
  category: GoalCategory;
  priority: Priority;
  status: GoalStatus;
  progress: number;
  startDate?: string | null;
  targetDate?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
  milestones: Milestone[];
}

export interface WeeklyReview {
  id: string;
  weekStartDate: string;
  difficulties?: string | null;
  lessonsLearned?: string | null;
  nextPriorities?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
}