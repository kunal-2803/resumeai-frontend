import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FileCode, FileText, ArrowRight, ArrowLeft, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import ATSScoreCard from '@/components/ATSScoreCard';
import SkillGapWarning from '@/components/SkillGapWarning';
import { generateResume, calculateATSScore } from '@/api/resumeApi';
import { ATS_SCORE_THRESHOLDS } from '@/utils/constants';
import { useResume } from '@/context/ResumeContext';

type OutputType = 'latex' | 'direct';

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const { resumeData, jobDescription, atsScore, resumeId, updateAtsScore, updateAtsReport } = useResume();
  const [outputType, setOutputType] = useState<OutputType>('direct');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCalculatingScore, setIsCalculatingScore] = useState(true);
  const [missingSkills, setMissingSkills] = useState<string[]>([]);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    // Calculate ATS score using API
    const calculateScore = async () => {
      if (!jobDescription || jobDescription.trim().length < 50) {
        setIsCalculatingScore(false);
        return;
      }

      setIsCalculatingScore(true);
      try {
        const result = await calculateATSScore(resumeData || {}, jobDescription, resumeId);
        
        if (result.success) {
          updateAtsScore(result.score);
          setMissingSkills(result.missingSkills || []);
          
          // Store full ATS report
          updateAtsReport({
            score: result.score,
            skillMatch: result.skillMatch,
            missingSkills: result.missingSkills,
            keywordImprovements: result.keywordImprovements,
            experienceAlignment: result.experienceAlignment,
          });
          
          if (result.score < ATS_SCORE_THRESHOLDS.FAIR) {
            setShowWarning(true);
          }
        }
      } catch (error) {
        console.error('Failed to calculate ATS score:', error);
      } finally {
        setIsCalculatingScore(false);
      }
    };

    calculateScore();
  }, [jobDescription, resumeData, resumeId, updateAtsScore, updateAtsReport]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    
    try {
      const result = await generateResume({
        resumeData: resumeData || {},
        jobDescription: jobDescription,
        outputType,
      });
      
      if (result.success) {
        // Store generated resume and output type
        sessionStorage.setItem('outputType', outputType);
        sessionStorage.setItem('generatedResume', result.generatedResume);
        navigate('/edit');
      }
    } catch (error) {
      console.error('Failed to generate resume:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImproveProfile = () => {
    navigate('/edit');
  };

  const outputOptions = [
    {
      id: 'direct' as OutputType,
      icon: FileText,
      title: 'Direct Resume',
      description: 'Generate a ready-to-use, ATS-optimized resume in standard format',
      recommended: true,
    },
    {
      id: 'latex' as OutputType,
      icon: FileCode,
      title: 'LaTeX Resume',
      description: 'Generate professional LaTeX source code for advanced customization',
      recommended: false,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-foreground mb-2">Build Your Resume</h1>
          <p className="text-muted-foreground">
            Choose how you want to generate your ATS-optimized resume
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* ATS Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {isCalculatingScore ? (
              <div className="bg-card border border-border rounded-lg p-6 shadow-md">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  <span className="text-muted-foreground">Analyzing resume match...</span>
                </div>
              </div>
            ) : (
              <ATSScoreCard score={atsScore} previousScore={undefined} />
            )}
          </motion.div>

          {/* Warning Banner */}
          {showWarning && !isCalculatingScore && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <SkillGapWarning
                score={atsScore}
                missingSkills={missingSkills}
                onGenerateAnyway={() => setShowWarning(false)}
                onImproveProfile={handleImproveProfile}
                onDismiss={() => setShowWarning(false)}
              />
            </motion.div>
          )}

          {/* Output Type Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-xl shadow-lg overflow-hidden"
          >
            <div className="p-6">
              <h2 className="font-semibold text-foreground mb-4">Choose Output Format</h2>
              
              <div className="grid gap-4 md:grid-cols-2">
                {outputOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = outputType === option.id;

                  return (
                    <button
                      key={option.id}
                      onClick={() => setOutputType(option.id)}
                      className={`relative text-left p-4 rounded-lg border-2 transition-all ${
                        isSelected
                          ? 'border-primary bg-primary/5 shadow-md'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                      }`}
                    >
                      {option.recommended && (
                        <span className="absolute -top-2 -right-2 px-2 py-0.5 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                          Recommended
                        </span>
                      )}
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground">{option.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">
                            {option.description}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="mt-6 p-4 bg-accent/50 rounded-lg">
                <h4 className="font-medium text-sm text-foreground mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  What happens next?
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Your resume will be analyzed and restructured</li>
                  <li>• Keywords from the job description will be incorporated</li>
                  <li>• You'll be able to edit each section individually</li>
                  <li>• AI suggestions will help improve each bullet point</li>
                </ul>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-6 mt-6 border-t border-border">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/job-description')}
                  className="text-muted-foreground"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <Button onClick={handleGenerate} disabled={isGenerating}>
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Resume
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Disclaimer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1"
          >
            <AlertCircle className="w-3 h-3" />
            Your data is processed securely and not stored permanently
          </motion.p>
        </div>
      </main>
    </div>
  );
};

export default ResumeBuilder;
