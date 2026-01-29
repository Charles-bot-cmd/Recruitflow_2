
export enum UserRole {
  RECRUITER = 'recruiter',
  CANDIDATE = 'candidate'
}

export enum CampaignStatus {
  DRAFT = 'Draft',
  ACTIVE = 'Active',
  CLOSED = 'Closed'
}

export enum ApplicationStatus {
  PENDING = 'Pending',
  SCREENED = 'Screened',
  QUALIFIED = 'Qualified',
  UNQUALIFIED = 'Unqualified',
  CANCELED = 'Canceled',
  INTERVIEW = 'Interview',
  HIRED = 'Hired',
  REJECTED = 'Rejected'
}

export enum FieldType {
  TEXT = 'Text',
  TEXTAREA = 'Text Area',
  EMAIL = 'Email',
  PHONE = 'Phone',
  DATE = 'Date',
  NUMBER = 'Number',
  FILE = 'Resume (PDF/DOC)',
  RADIO = 'Radio',
  CHECKBOX = 'Checkbox',
  DROPDOWN = 'Dropdown'
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  options?: string[]; // For Dropdown/Radio
}

export interface CampaignStyling {
  primaryColor: string;
  backgroundColor: string;
  theme: 'modern' | 'classic' | 'minimal';
  fontFamily: 'Inter' | 'Lexend';
  logoUrl?: string;
}

export interface CampaignRequirement {
  id: string;
  text: string;
  weight: number; // 1-5
  physicalThreshold?: string; // e.g. "90 lbs force"
}

export interface Campaign {
  id: string;
  recruiterId: string;
  title: string;
  description: string;
  requirements: CampaignRequirement[];
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  formFields: FormField[];
  styling: CampaignStyling;
  logoUrl?: string;
}

export interface CalendarEvent {
  id: string;
  recruiterId: string;
  title: string;
  date: string; // ISO Date string
  time: string;
  type: 'interview' | 'deadline' | 'screening' | 'meeting' | 'campaign-start' | 'campaign-end';
  campaignId?: string;
  applicationId?: string;
  meetingLink?: string;
}

export interface Task {
  id: string;
  recruiterId: string;
  title: string;
  dueDate: string;
  startTime?: string;
  endTime?: string;
  type: 'follow-up' | 'outreach' | 'other';
  completed: boolean;
  campaignId?: string;
  linkedEventId?: string;
}

export interface Application {
  id: string;
  candidateId: string;
  campaignId: string;
  status: ApplicationStatus;
  createdAt: string;
  responses: Record<string, any>;
  resumeUrl: string; 
  resumeName?: string;
  resumeText?: string;
  
  // Talent Evaluation & Hiring Process
  talent_status?: 'qualified' | 'unqualified' | 'canceled';
  talent_score?: number;
  talent_summary?: string;
  talent_report?: string;
  interview_notes?: string;
  
  // Interview Logistics
  meeting_link?: string;
  meeting_date?: string;
  interview_status?: 'pending' | 'confirmed' | 'declined';
  
  screened_at?: string;
}

export interface AIEvaluation {
  score: number;
  status: 'qualified' | 'unqualified' | 'canceled';
  summary: string;
  report: string;
}

export interface User {
  id: string;
  email: string;
  password?: string; // Added for mock auth
  role: UserRole;
  name: string;
  companyName?: string;
  department?: string;
  bio?: string;
  headline?: string;
  location?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  phone?: string;
  profileData?: {
    skills: string[];
    experienceYears?: number;
    resumeUrl?: string;
    currentCompany?: string;
  };
}
