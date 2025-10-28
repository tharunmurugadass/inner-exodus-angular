export enum TaskType {
  EXERCISE = 'EXERCISE',
  HABIT = 'HABIT',
  REFLECTION = 'REFLECTION',
  MEASUREMENT = 'MEASUREMENT',
  OTHER = 'OTHER'
}

export interface ChallengeTask {
  id: number;
  challengeId: number;
  taskName: string;
  taskDescription?: string;
  isActive: boolean;
  taskType: TaskType;
  taskOrder: number;
  pointsPerCompletion: number;
}

export interface DailyTaskProgress {
  id: number;
  challengeTaskId: number;
  taskName: string;
  taskDescription?: string;
  dayNumber: number;
  completionDate: string;
  isCompleted: boolean;
  actualValue?: string;
  completionTime?: string;
  notes?: string;
  pointsEarned: number;
}

export interface DailySession {
  enrollmentId: number;
  challengeId: number;
  challengeTitle: string;
  dayNumber: number;
  sessionDate: string;
  isSessionCompleted: boolean;
  totalTasks: number;
  completedTasks: number;
  completionPercentage: number;
  totalPointsEarned: number;
  tasks: DailyTaskProgress[];
}

export interface UpdateTaskProgressRequest {
  isCompleted: boolean;
  actualValue?: string;
  completionTime?: string;
  notes?: string;
}

export interface CreateChallengeTaskRequest {
  taskName: string;
  taskDescription?: string;
  taskType: TaskType;
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data?: T;
  errorCode?: string;
}
