import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Link2, FileText, ArrowRight, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import Header from '@/components/Header';
import { extractJDFromLink } from '@/api/resumeApi';
import { useResume } from '@/context/ResumeContext';

const JobDescription = () => {
  const navigate = useNavigate();
  const { jobDescription: contextJobDescription, updateJobDescription } = useResume();
  const [jobUrl, setJobUrl] = useState('');
  const [jobDescription, setJobDescription] = useState(contextJobDescription);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);

  // Sync local state with context when context changes
  useEffect(() => {
    setJobDescription(contextJobDescription);
  }, [contextJobDescription]);

  const handleExtractFromLink = async () => {
    if (!jobUrl.trim()) return;

    setIsExtracting(true);
    setExtractionError(null);

    try {
      const result = await extractJDFromLink(jobUrl);
      if (result.success && result.jobDescription) {
        setJobDescription(result.jobDescription);
      } else {
        setExtractionError(
          'Could not extract job description from this URL. Please paste it manually below.'
        );
      }
    } catch {
      setExtractionError('Extraction failed. Please paste the job description manually.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleContinue = () => {
    if (jobDescription.trim().length < 50) return;

    // Update context (which also saves to sessionStorage)
    updateJobDescription(jobDescription);
    navigate('/build');
  };

  const canContinue = jobDescription.trim().length >= 50;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">Add Job Description</h1>
          <p className="text-muted-foreground">
            Paste the target job description to optimize your resume for ATS systems
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 space-y-6">
            {/* URL Extraction */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                <Link2 className="w-4 h-4 text-primary" />
                Extract from Job URL
                <span className="text-xs text-muted-foreground font-normal">(Optional)</span>
              </label>
              <div className="flex gap-2">
                <Input
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  placeholder="https://linkedin.com/jobs/view/..."
                  className="flex-1"
                />
                <Button
                  variant="secondary"
                  onClick={handleExtractFromLink}
                  disabled={!jobUrl.trim() || isExtracting}
                >
                  {isExtracting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Extract'
                  )}
                </Button>
              </div>
              {extractionError && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-1 text-sm text-warning mt-2"
                >
                  <AlertCircle className="w-4 h-4" />
                  {extractionError}
                </motion.p>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center">
                <div className="flex-1 border-t border-border" />
                <span className="px-3 text-xs text-muted-foreground bg-card">or</span>
                <div className="flex-1 border-t border-border" />
              </div>
            </div>

            {/* Manual Paste */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                <FileText className="w-4 h-4 text-primary" />
                Paste Job Description
                <span className="text-xs text-destructive">*</span>
              </label>
              <Textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the complete job description here...

Include:
• Job title and company
• Requirements and qualifications
• Responsibilities
• Skills needed
• Nice-to-haves"
                className="min-h-[300px] resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-muted-foreground">
                  {jobDescription.length > 0 && (
                    <>
                      {jobDescription.length} characters
                      {jobDescription.length < 50 && ' (minimum 50 required)'}
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-accent/50 rounded-lg p-4">
              <h4 className="font-medium text-sm text-foreground mb-2">
                Tips for best results:
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  Copy the entire job posting including requirements and qualifications
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  Include both required and preferred skills mentioned
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  The more detailed the JD, the better the optimization
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => navigate('/upload')}
                className="text-muted-foreground"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button onClick={handleContinue} disabled={!canContinue}>
                Continue
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default JobDescription;
