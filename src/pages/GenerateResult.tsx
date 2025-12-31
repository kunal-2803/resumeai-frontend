import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  FileText,
  FileCode,
  ArrowLeft,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import ResumePreview from '@/components/ResumePreview';
import ATSScoreCard from '@/components/ATSScoreCard';
import { downloadResume } from '@/api/resumeApi';
import type { ResumeData } from '@/utils/constants';
import { useResume } from '@/context/ResumeContext';

const GenerateResult = () => {
  const navigate = useNavigate();
  const { resumeData: contextResumeData, atsScore, atsReport, resumeId } = useResume();

  // Use resume data from context
  const displayResumeData: ResumeData = contextResumeData || {
    summary: '',
    skills: [],
    experience: [],
    projects: [],
    education: [],
  };

  // Calculate improvements dynamically from ATS report
  const improvements = atsReport ? [
    { label: 'Keywords Optimized', value: atsReport.keywordImprovements?.length || 0 },
    { label: 'Skills Matched', value: Math.round(atsReport.skillMatch / 10) },
    { label: 'Experience Alignment', value: Math.round(atsReport.experienceAlignment / 10) },
  ] : [
    { label: 'Keywords Optimized', value: 0 },
    { label: 'Skills Matched', value: 0 },
    { label: 'Experience Alignment', value: 0 },
  ];

  const handleDownload = async (format: 'pdf' | 'latex') => {
    try {
      if (!displayResumeData || Object.keys(displayResumeData).length === 0) {
        alert('No resume data available to download');
        return;
      }
      await downloadResume(displayResumeData, format);
    } catch (error) {
      console.error('Download failed:', error);
      alert(error instanceof Error ? error.message : 'Failed to download resume');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/10 mb-4">
            <CheckCircle2 className="w-8 h-8 text-success" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Your Resume is Ready!</h1>
          <p className="text-muted-foreground">
            Preview your ATS-optimized resume and download it in your preferred format
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1 space-y-4"
          >
            {/* Score Comparison */}
            <ATSScoreCard 
              score={atsScore || 0} 
              previousScore={atsReport ? Math.max(0, atsReport.score - 10) : undefined} 
              showComparison={!!atsReport} 
            />

            {/* Improvements Made */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Improvements Made
              </h3>
              <div className="space-y-2">
                {improvements.map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span className="text-sm font-medium text-success">+{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Download Options */}
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <Download className="w-4 h-4 text-primary" />
                Download Resume
              </h3>
              <div className="space-y-2">
                <Button
                  onClick={() => handleDownload('pdf')}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Download as PDF
                </Button>
                <Button
                  onClick={() => handleDownload('latex')}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <FileCode className="w-4 h-4 mr-2" />
                  Download LaTeX Source
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/ats-report')}
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                View Detailed ATS Report
              </Button>
              <Button
                variant="ghost"
                className="w-full text-muted-foreground"
                onClick={() => navigate('/edit')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Editor
              </Button>
            </div>
          </motion.div>

          {/* Resume Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-card border border-border rounded-lg overflow-hidden shadow-lg">
              <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Resume Preview</span>
                </div>
                <span className="text-xs text-muted-foreground">ATS-Optimized Format</span>
              </div>
              <div className="max-h-[800px] overflow-y-auto">
                <ResumePreview resumeData={displayResumeData} />
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default GenerateResult;
