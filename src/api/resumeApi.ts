import type { ResumeData } from '@/utils/constants';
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

/**
 * Upload resume file or text
 * @param resumeData - File object or plain text resume content
 * @returns Parsed resume data
 */
export const uploadResume = async (resumeData: File | string): Promise<{
  success: boolean;
  resumeId: string;
  parsedData: ResumeData | null;
}> => {
  try {
    let response;
    
    if (resumeData instanceof File) {
      // Upload file using FormData
      const formData = new FormData();
      formData.append('file', resumeData);
      
      response = await apiClient.post('/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    } else {
      // Upload text
      response = await apiClient.post('/resume/upload', {
        text: resumeData,
      });
    }
    
    // Convert backend response to ResumeData format
    // Backend returns: { rawText, skills, experience[], structuredData? }
    // Frontend expects: ResumeData { summary, skills, experience[], projects[], education[] }
    const backendData = response.data.parsedData;
    let parsedData: ResumeData | null = null;
    
    if (backendData) {
      // Use AI-parsed structured data if available, otherwise fall back to simple parsing
      if (backendData.structuredData) {
        parsedData = backendData.structuredData;
      } else {
        // Fallback: convert simple parsed data to ResumeData format
        parsedData = {
          summary: backendData.rawText || '',
          skills: backendData.skills || [],
          experience: (backendData.experience || []).map((exp: string, index: number) => ({
            id: `exp-${index}`,
            title: '',
            company: '',
            bullets: [exp],
            startDate: '',
          })),
          projects: [],
          education: [],
        };
      }
    }
    
    return {
      success: response.data.success,
      resumeId: response.data.resumeId,
      parsedData,
    };
  } catch (error) {
    console.error('Error uploading resume:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to upload resume');
    }
    throw error;
  }
};

/**
 * Extract job description from URL
 * @param jobUrl - URL of the job posting
 * @returns Extracted job description text
 */
export const extractJDFromLink = async (jobUrl: string): Promise<{
  success: boolean;
  jobDescription: string;
  company: string;
  title: string;
}> => {
  try {
    const response = await apiClient.post('/job/extract', {
      url: jobUrl,
    });
    
    return {
      success: response.data.success,
      jobDescription: response.data.jobDescription || '',
      company: response.data.company || '',
      title: response.data.title || '',
    };
  } catch (error) {
    console.error('Error extracting job description:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to extract job description');
    }
    throw error;
  }
};

/**
 * Generate optimized resume
 * @param data - Resume data, job description, and output type
 * @returns Generated resume content
 */
export const generateResume = async (data: {
  resumeData: ResumeData | Record<string, never>;
  jobDescription: string;
  outputType: 'latex' | 'direct';
}) => {
  try {
    const response = await apiClient.post('/resume/generate', {
      resumeData: data.resumeData,
      jobDescription: data.jobDescription,
      outputType: data.outputType,
    });
    
    return {
      success: response.data.success,
      generatedResume: response.data.generatedResume || '',
      format: response.data.format || data.outputType,
    };
  } catch (error) {
    console.error('Error generating resume:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to generate resume');
    }
    throw error;
  }
};

/**
 * Improve a specific section of the resume using AI
 * @param data - Section type, content, and job description for context
 * @returns Improved section content
 */
export const improveSection = async (data: {
  sectionType: 'summary' | 'skills' | 'experience' | 'projects' | 'education';
  sectionContent: string;
  jobDescription: string;
}): Promise<{
  success: boolean;
  improvedContent: string;
  changes: string[];
}> => {
  try {
    const response = await apiClient.post('/resume/improve-section', {
      sectionType: data.sectionType,
      sectionContent: data.sectionContent,
      jobDescription: data.jobDescription,
    });
    
    return {
      success: response.data.success,
      improvedContent: response.data.improvedContent || '',
      changes: response.data.changes || [],
    };
  } catch (error) {
    console.error('Error improving section:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to improve section');
    }
    throw error;
  }
};

/**
 * Calculate ATS compatibility score
 * @param resumeData - Current resume data
 * @param jobDescription - Target job description
 * @param resumeId - Optional resume ID to update in database
 * @returns ATS score and analysis
 */
export const calculateATSScore = async (
  resumeData: ResumeData | Record<string, never>,
  jobDescription: string,
  resumeId?: string | null
): Promise<{
  success: boolean;
  score: number;
  skillMatch: number;
  missingSkills: string[];
  keywordImprovements: string[];
  experienceAlignment: number;
}> => {
  try {
    const response = await apiClient.post('/resume/ats-score', {
      resumeData,
      jobDescription,
      ...(resumeId && { resumeId }),
    });
    
    return {
      success: response.data.success,
      score: response.data.score || 0,
      skillMatch: response.data.skillMatch || 0,
      missingSkills: response.data.missingSkills || [],
      keywordImprovements: response.data.keywordImprovements || [],
      experienceAlignment: response.data.experienceAlignment || 0,
    };
  } catch (error) {
    console.error('Error calculating ATS score:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to calculate ATS score');
    }
    throw error;
  }
};

/**
 * Download resume in specified format
 * @param resumeData - Resume data to download
 * @param format - Download format (pdf or latex)
 */
export const downloadResume = async (
  resumeData: ResumeData,
  format: 'pdf' | 'latex'
): Promise<void> => {
  try {
    const response = await apiClient.post(
      `/resume/download?format=${format}`,
      { resumeData },
      {
        responseType: 'blob', // Important: receive as blob for file download
      }
    );
    
    // Create a blob URL and trigger download
    const blob = new Blob([response.data], {
      type: format === 'pdf' ? 'application/pdf' : 'application/x-latex',
    });
    
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = format === 'pdf' ? 'resume.pdf' : 'resume.tex';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading resume:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to download resume');
    }
    throw error;
  }
};
