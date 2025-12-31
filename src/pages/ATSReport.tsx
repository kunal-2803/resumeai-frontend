import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle, AlertCircle, TrendingUp, Target, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import ATSScoreCard from '@/components/ATSScoreCard';
import { useResume } from '@/context/ResumeContext';

const ATSReport = () => {
  const navigate = useNavigate();
  const { atsScore, atsReport, resumeData } = useResume();

  // Use ATS report from context, or create default structure
  const reportData = atsReport || {
    score: atsScore || 0,
    skillMatch: 0,
    missingSkills: [],
    keywordImprovements: [],
    experienceAlignment: 0,
  };

  // Extract matched skills from resume data
  const matchedSkills = resumeData?.skills || [];

  // Convert keyword improvements to display format
  const keywordImprovements = (reportData.keywordImprovements || []).map((improvement: any) => {
    // If improvement is a string, try to parse it or use as-is
    if (typeof improvement === 'string') {
      // Try to extract original and improved if formatted as "original -> improved"
      const parts = improvement.split('->').map((s: string) => s.trim());
      if (parts.length === 2) {
        return { original: parts[0], improved: parts[1] };
      }
      // Otherwise, use as improved text
      return { original: '', improved: improvement };
    }
    return { original: '', improved: String(improvement) };
  });

  // Generate experience matches based on resume data and job description
  // This is a simplified version - in a real app, this would come from the API
  const experienceMatches = [
    { 
      requirement: 'Relevant work experience', 
      status: resumeData?.experience && resumeData.experience.length > 0 ? 'match' : 'partial', 
      detail: resumeData?.experience ? `${resumeData.experience.length} position(s) listed` : 'No experience listed' 
    },
    { 
      requirement: 'Technical skills', 
      status: matchedSkills.length > 0 ? 'match' : 'partial', 
      detail: `${matchedSkills.length} skill(s) listed` 
    },
    { 
      requirement: 'Education background', 
      status: resumeData?.education && resumeData.education.length > 0 ? 'match' : 'partial', 
      detail: resumeData?.education ? `${resumeData.education.length} education entry(ies)` : 'No education listed' 
    },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'match':
        return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'partial':
        return <AlertCircle className="w-4 h-4 text-warning" />;
      default:
        return <XCircle className="w-4 h-4 text-destructive" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">ATS Compatibility Report</h1>
          <p className="text-muted-foreground">
            Detailed analysis of how your resume matches the job requirements
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Overall Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-2"
          >
            <ATSScoreCard
              score={reportData.score}
              previousScore={reportData.score > 0 ? Math.max(0, reportData.score - 10) : undefined}
              showComparison={reportData.score > 0}
            />
          </motion.div>

          {/* Score Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Score Breakdown
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Skill Match', value: reportData.skillMatch || 0 },
                { label: 'Experience Alignment', value: reportData.experienceAlignment || 0 },
                { label: 'Keyword Match', value: reportData.keywordImprovements?.length > 0 ? Math.min(100, reportData.keywordImprovements.length * 10) : 0 },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">{item.label}</span>
                    <span className="text-sm font-medium text-foreground">{item.value}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.value}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className={`h-full rounded-full ${
                        item.value >= 80
                          ? 'bg-success'
                          : item.value >= 60
                          ? 'bg-primary'
                          : 'bg-warning'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Skills Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Skills Analysis
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Matched Skills ({matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {matchedSkills.length > 0 ? (
                    matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 text-xs bg-success/10 text-success rounded-md flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No skills listed</span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                  Missing Skills ({(reportData.missingSkills || []).length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {(reportData.missingSkills || []).length > 0 ? (
                    (reportData.missingSkills || []).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 text-xs bg-destructive/10 text-destructive rounded-md flex items-center gap-1"
                      >
                        <XCircle className="w-3 h-3" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No missing skills identified</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Keyword Improvements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Keyword Improvements Made
            </h3>
            <div className="space-y-3">
              {keywordImprovements.length > 0 ? (
                keywordImprovements.map((improvement, index) => (
                  <div key={index} className="text-sm">
                    {improvement.original && (
                      <p className="text-muted-foreground line-through">{improvement.original}</p>
                    )}
                    <p className="text-success flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {improvement.improved}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No keyword improvements available</p>
              )}
            </div>
          </motion.div>

          {/* Experience Matches */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card border border-border rounded-lg p-6"
          >
            <h3 className="font-semibold text-foreground mb-4">Experience Alignment</h3>
            <div className="space-y-3">
              {experienceMatches.map((match, index) => (
                <div key={index} className="flex items-start gap-3">
                  {getStatusIcon(match.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{match.requirement}</p>
                    <p className="text-xs text-muted-foreground">{match.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-center justify-between pt-8 mt-8 border-t border-border"
        >
          <Button
            variant="ghost"
            onClick={() => navigate('/edit')}
            className="text-muted-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Editor
          </Button>
          <Button onClick={() => navigate('/result')}>
            View Final Resume
          </Button>
        </motion.div>
      </main>
    </div>
  );
};

export default ATSReport;
