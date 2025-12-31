import { motion } from 'framer-motion';
import { AlertTriangle, ChevronRight, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SkillGapWarningProps {
  score: number;
  missingSkills?: string[];
  onGenerateAnyway: () => void;
  onImproveProfile: () => void;
  onDismiss?: () => void;
}

const SkillGapWarning = ({
  score,
  missingSkills = [],
  onGenerateAnyway,
  onImproveProfile,
  onDismiss,
}: SkillGapWarningProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-warning/10 border border-warning/30 rounded-lg p-5"
    >
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 hover:bg-warning/20 rounded transition-colors"
        >
          <X className="w-4 h-4 text-warning" />
        </button>
      )}

      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-warning" />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground mb-1">
            Low Profile Match Detected
          </h3>
          <p className="text-sm text-muted-foreground mb-3">
            Your profile matches only <span className="font-semibold text-warning">{score}%</span> of this job. 
            You can still generate the resume, but consider improving your profile first.
          </p>

          {missingSkills.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
                Missing Key Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {missingSkills.slice(0, 5).map((skill, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-muted rounded-md text-muted-foreground"
                  >
                    {skill}
                  </span>
                ))}
                {missingSkills.length > 5 && (
                  <span className="px-2 py-1 text-xs bg-muted rounded-md text-muted-foreground">
                    +{missingSkills.length - 5} more
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={onGenerateAnyway}
              className="text-muted-foreground hover:text-foreground"
            >
              Generate Anyway
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
            <Button
              size="sm"
              onClick={onImproveProfile}
              className="bg-warning hover:bg-warning/90 text-warning-foreground"
            >
              <Sparkles className="w-4 h-4 mr-1" />
              Improve Profile
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SkillGapWarning;
