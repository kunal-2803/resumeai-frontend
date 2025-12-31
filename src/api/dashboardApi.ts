import axios from 'axios';

// API base URL - adjust this based on your backend configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface ResumePreview {
  summary: string;
  skills: string[];
}

export interface DashboardResume {
  id: string;
  jobDescription: string;
  atsScore: number | null;
  status: 'draft' | 'parsed' | 'generated' | 'completed';
  createdAt: string;
  updatedAt: string;
  preview: ResumePreview;
}

export interface DashboardResponse {
  success: boolean;
  resumes: DashboardResume[];
  count: number;
}

/**
 * Get all resumes for the authenticated user
 * @returns Dashboard response with resumes list
 */
export const getDashboardResumes = async (): Promise<DashboardResponse> => {
  try {
    const response = await apiClient.get<DashboardResponse>('/dashboard/resumes');
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to fetch resumes');
    }
    throw error;
  }
};

