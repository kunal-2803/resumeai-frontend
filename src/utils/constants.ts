// Resume sections
export const RESUME_SECTIONS = [
  'summary',
  'skills',
  'experience',
  'projects',
  'education',
] as const;

export type ResumeSectionType = typeof RESUME_SECTIONS[number];

// ATS score thresholds
export const ATS_SCORE_THRESHOLDS = {
  EXCELLENT: 80,
  GOOD: 60,
  FAIR: 50,
  POOR: 0,
} as const;

// File upload constraints
export const FILE_UPLOAD = {
  MAX_SIZE_MB: 5,
  ACCEPTED_TYPES: ['.pdf', '.doc', '.docx'],
  ACCEPTED_MIME_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
} as const;

// Section labels for UI
export const SECTION_LABELS: Record<ResumeSectionType, string> = {
  summary: 'Professional Summary',
  skills: 'Skills',
  experience: 'Work Experience',
  projects: 'Projects',
  education: 'Education',
};

// Sample resume data structure (for reference)
export interface ResumeData {
  id?: string;
  summary: string;
  skills: string[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  contact?: ContactInfo;
}

export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  graduationDate: string;
  gpa?: string;
  highlights?: string[];
}

export interface ContactInfo {
  name: string;
  email: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  location?: string;
}

// Navigation steps
export const WORKFLOW_STEPS = [
  { path: '/upload', label: 'Upload Resume', step: 1 },
  { path: '/job-description', label: 'Job Description', step: 2 },
  { path: '/build', label: 'Build Resume', step: 3 },
  { path: '/edit', label: 'Edit & Improve', step: 4 },
  { path: '/result', label: 'Download', step: 5 },
] as const;
