export type IssueType = 'Electricity' | 'Sewage' | 'Infra' | 'Water' | 'Other';

export type CaseStatus = 'Pending' | 'Under Review' | 'Assigned' | 'Resolved';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface CaseReport {
  id: string; // e.g., CIV-REP-892
  type: IssueType;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  status: CaseStatus;
  priority: PriorityLevel;
  images: string[];
  createdAt: string;
  assignedWorkerId: string | null;
  filedBy: string;
  lastUpdate: string;
  surveyorNotes?: string;
  verificationProof?: string | null; // Base64 or placeholder URL
  verificationNotes?: string;
}

export interface FieldWorker {
  id: string;
  name: string;
  status: 'Active Duty' | 'Off Duty';
  station: string;
  avatarUrl?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  operator: string;
  action: string;
  details: string;
  referenceId: string;
}

export interface StickyNote {
  id: string;
  text: string;
  color: string; // hex or class
  rotation: string; // e.g., 'rotate-2'
}

export type UserRole = 'citizen' | 'worker' | 'admin';

export interface AuthenticatedUser {
  username: string;
  role: UserRole;
  name: string;
  workerId?: string; // Present if role is 'worker'
}

export interface Correction {
  id: string;
  image: string;
  mimeType: string;
  originalAnalysis: {
    isValidIssue: boolean;
    rejectionReason: string;
    type: string;
    description: string;
    priority: string;
  };
  correctedAnalysis: {
    isValidIssue: boolean;
    rejectionReason: string;
    type: string;
    description: string;
    priority: string;
  };
  feedbackGiven: 'yes' | 'no';
  timestamp: string;
}

