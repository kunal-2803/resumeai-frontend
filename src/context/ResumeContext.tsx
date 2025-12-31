import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { ResumeData } from '@/utils/constants';

interface ATSReportData {
  score: number;
  skillMatch: number;
  missingSkills: string[];
  keywordImprovements: string[];
  experienceAlignment: number;
}

interface ResumeContextType {
  // State
  resumeData: ResumeData | null;
  jobDescription: string;
  atsScore: number;
  atsReport: ATSReportData | null;
  generatedResume: string | null;
  resumeId: string | null;

  // Update functions
  updateResumeData: (data: ResumeData | null) => void;
  updateJobDescription: (description: string) => void;
  updateAtsScore: (score: number) => void;
  updateAtsReport: (report: ATSReportData | null) => void;
  updateGeneratedResume: (resume: string | null) => void;
  updateResumeId: (id: string | null) => void;

  // Helper functions
  resetContext: () => void;
}

const ResumeContext = createContext<ResumeContextType | undefined>(undefined);

interface ResumeProviderProps {
  children: ReactNode;
}

export const ResumeProvider = ({ children }: ResumeProviderProps) => {
  // Initialize state from sessionStorage if available
  const [resumeData, setResumeData] = useState<ResumeData | null>(() => {
    try {
      const stored = sessionStorage.getItem('resumeData');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  
  const [jobDescription, setJobDescription] = useState<string>(() => {
    return sessionStorage.getItem('jobDescription') || '';
  });
  
  const [atsScore, setAtsScore] = useState<number>(() => {
    const stored = sessionStorage.getItem('atsScore');
    return stored ? parseInt(stored, 10) : 0;
  });

  const [atsReport, setAtsReport] = useState<ATSReportData | null>(() => {
    try {
      const stored = sessionStorage.getItem('atsReport');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [generatedResume, setGeneratedResume] = useState<string | null>(() => {
    return sessionStorage.getItem('generatedResume') || null;
  });

  const [resumeId, setResumeId] = useState<string | null>(() => {
    return sessionStorage.getItem('resumeId') || null;
  });

  const updateResumeData = useCallback((data: ResumeData | null) => {
    setResumeData(data);
    // Optionally save to sessionStorage for persistence
    if (data) {
      sessionStorage.setItem('resumeData', JSON.stringify(data));
    } else {
      sessionStorage.removeItem('resumeData');
    }
  }, []);

  const updateJobDescription = useCallback((description: string) => {
    setJobDescription(description);
    // Optionally save to sessionStorage for persistence
    if (description) {
      sessionStorage.setItem('jobDescription', description);
    } else {
      sessionStorage.removeItem('jobDescription');
    }
  }, []);

  const updateAtsScore = useCallback((score: number) => {
    setAtsScore(score);
    // Optionally save to sessionStorage for persistence
    sessionStorage.setItem('atsScore', score.toString());
  }, []);

  const updateAtsReport = useCallback((report: ATSReportData | null) => {
    setAtsReport(report);
    if (report) {
      sessionStorage.setItem('atsReport', JSON.stringify(report));
    } else {
      sessionStorage.removeItem('atsReport');
    }
  }, []);

  const updateGeneratedResume = useCallback((resume: string | null) => {
    setGeneratedResume(resume);
    if (resume) {
      sessionStorage.setItem('generatedResume', resume);
    } else {
      sessionStorage.removeItem('generatedResume');
    }
  }, []);

  const updateResumeId = useCallback((id: string | null) => {
    setResumeId(id);
    if (id) {
      sessionStorage.setItem('resumeId', id);
    } else {
      sessionStorage.removeItem('resumeId');
    }
  }, []);

  const resetContext = useCallback(() => {
    setResumeData(null);
    setJobDescription('');
    setAtsScore(0);
    setAtsReport(null);
    setGeneratedResume(null);
    setResumeId(null);
    sessionStorage.removeItem('resumeData');
    sessionStorage.removeItem('jobDescription');
    sessionStorage.removeItem('atsScore');
    sessionStorage.removeItem('atsReport');
    sessionStorage.removeItem('generatedResume');
    sessionStorage.removeItem('resumeId');
  }, []);

  const value: ResumeContextType = {
    resumeData,
    jobDescription,
    atsScore,
    atsReport,
    generatedResume,
    resumeId,
    updateResumeData,
    updateJobDescription,
    updateAtsScore,
    updateAtsReport,
    updateGeneratedResume,
    updateResumeId,
    resetContext,
  };

  return <ResumeContext.Provider value={value}>{children}</ResumeContext.Provider>;
};

export const useResume = (): ResumeContextType => {
  const context = useContext(ResumeContext);
  if (context === undefined) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
};

