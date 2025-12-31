import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import SectionEditor from '@/components/SectionEditor';
import ATSScoreCard from '@/components/ATSScoreCard';
import { improveSection } from '@/api/resumeApi';
import { RESUME_SECTIONS, ResumeSectionType, type ResumeData } from '@/utils/constants';
import { useResume } from '@/context/ResumeContext';

// Helper function to convert ResumeData to section format for editing
const convertResumeDataToSections = (resumeData: ResumeData | null): Record<ResumeSectionType, string | string[]> => {
  if (!resumeData) {
    return {
      summary: '',
      skills: [],
      experience: [],
      projects: [],
      education: [],
    };
  }

  return {
    summary: resumeData.summary || '',
    skills: resumeData.skills || [],
    experience: resumeData.experience?.map(exp => 
      `${exp.title} at ${exp.company}${exp.location ? `, ${exp.location}` : ''} (${exp.startDate}${exp.endDate ? ` - ${exp.endDate}` : exp.current ? ' - Present' : ''})\n${exp.bullets.join('\n')}`
    ) || [],
    projects: resumeData.projects?.map(proj => 
      `${proj.name}: ${proj.description}\nTechnologies: ${proj.technologies?.join(', ') || ''}\n${proj.bullets.join('\n')}`
    ) || [],
    education: resumeData.education?.map(edu => 
      `${edu.degree} from ${edu.institution}${edu.location ? `, ${edu.location}` : ''} (${edu.graduationDate})${edu.gpa ? ` - GPA: ${edu.gpa}` : ''}${edu.highlights ? `\n${edu.highlights.join(', ')}` : ''}`
    ) || [],
  };
};

const ResumeEditor = () => {
  const navigate = useNavigate();
  const { 
    resumeData: contextResumeData, 
    jobDescription, 
    atsScore, 
    atsReport, 
    updateAtsScore, 
    updateResumeData 
  } = useResume();
  
  const [resumeData, setResumeData] = useState<Record<ResumeSectionType, string | string[]>>(() => 
    convertResumeDataToSections(contextResumeData)
  );
  const [improvingSections, setImprovingSections] = useState<Set<ResumeSectionType>>(new Set());

  // Update local state when context changes
  useEffect(() => {
    setResumeData(convertResumeDataToSections(contextResumeData));
  }, [contextResumeData]);

  const handleSaveSection = (section: ResumeSectionType, content: string | string[]) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: content,
    }));
    // Note: Updating context would require parsing content back to ResumeData format
    // For now, we keep it in local state and update context on continue
  };

  const handleImproveSection = async (section: ResumeSectionType) => {
    setImprovingSections((prev) => new Set(prev).add(section));

    try {
      const sectionContent = Array.isArray(resumeData[section]) 
        ? JSON.stringify(resumeData[section])
        : resumeData[section] as string;

      const result = await improveSection({
        sectionType: section,
        sectionContent,
        jobDescription: jobDescription,
      });

      if (result.success && result.improvedContent) {
        // Parse improved content based on section type
        let improvedContent: string | string[];
        
        if (section === 'skills' || section === 'experience' || section === 'projects' || section === 'education') {
          // Try to parse as JSON array, fallback to string array split by newlines
          try {
            const parsed = JSON.parse(result.improvedContent);
            improvedContent = Array.isArray(parsed) ? parsed : [result.improvedContent];
          } catch {
            // If not JSON, split by newlines or use as single string
            improvedContent = result.improvedContent.includes('\n') 
              ? result.improvedContent.split('\n').filter(line => line.trim())
              : [result.improvedContent];
          }
        } else {
          improvedContent = result.improvedContent;
        }

        setResumeData((prev) => ({
          ...prev,
          [section]: improvedContent,
        }));

        // Update ATS score if available (small improvement)
        if (atsScore > 0) {
          updateAtsScore(Math.min(atsScore + 5, 100));
        }
      }
    } catch (error) {
      console.error('Failed to improve section:', error);
    } finally {
      setImprovingSections((prev) => {
        const next = new Set(prev);
        next.delete(section);
        return next;
      });
    }
  };

  const handleContinue = () => {
    sessionStorage.setItem('finalResumeData', JSON.stringify(resumeData));
    navigate('/result');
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
          <h1 className="text-3xl font-bold text-foreground mb-2">Edit Your Resume</h1>
          <p className="text-muted-foreground">
            Refine each section manually or use AI to enhance your content
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Score */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-24 space-y-4">
              <ATSScoreCard 
                score={atsScore} 
                previousScore={atsReport ? Math.max(0, atsReport.score - 10) : undefined} 
                showComparison={!!atsReport} 
              />

              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-medium text-sm text-foreground mb-3">Quick Tips</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    Use action verbs to start bullet points
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    Quantify achievements with numbers
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    Mirror keywords from the job description
                  </li>
                </ul>
              </div>

              <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Important</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ensure all information is truthful and accurate. AI suggestions are meant to improve phrasing, not fabricate experience.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Main Content - Sections */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-4"
          >
            {RESUME_SECTIONS.map((section, index) => (
              <motion.div
                key={section}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * (index + 1) }}
              >
                <SectionEditor
                  sectionType={section}
                  content={resumeData[section]}
                  onSave={(content) => handleSaveSection(section, content)}
                  onImproveWithAI={() => handleImproveSection(section)}
                  isImproving={improvingSections.has(section)}
                />
              </motion.div>
            ))}

            {/* Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => navigate('/build')}
                className="text-muted-foreground"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <Button onClick={handleContinue}>
                Continue to Preview
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default ResumeEditor;
