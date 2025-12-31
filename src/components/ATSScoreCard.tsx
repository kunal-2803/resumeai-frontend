import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { ATS_SCORE_THRESHOLDS } from '@/utils/constants';

interface ATSScoreCardProps {
  score: number;
  previousScore?: number;
  compact?: boolean;
  showComparison?: boolean;
}

const ATSScoreCard = ({ 
  score, 
  previousScore, 
  compact = false,
  showComparison = false 
}: ATSScoreCardProps) => {
  const getScoreColor = (s: number) => {
    if (s >= ATS_SCORE_THRESHOLDS.EXCELLENT) return 'text-success';
    if (s >= ATS_SCORE_THRESHOLDS.GOOD) return 'text-primary';
    if (s >= ATS_SCORE_THRESHOLDS.FAIR) return 'text-warning';
    return 'text-destructive';
  };

  const getScoreRingColor = (s: number) => {
    if (s >= ATS_SCORE_THRESHOLDS.EXCELLENT) return 'stroke-success';
    if (s >= ATS_SCORE_THRESHOLDS.GOOD) return 'stroke-primary';
    if (s >= ATS_SCORE_THRESHOLDS.FAIR) return 'stroke-warning';
    return 'stroke-destructive';
  };

  const getScoreLabel = (s: number) => {
    if (s >= ATS_SCORE_THRESHOLDS.EXCELLENT) return 'Excellent';
    if (s >= ATS_SCORE_THRESHOLDS.GOOD) return 'Good';
    if (s >= ATS_SCORE_THRESHOLDS.FAIR) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreIcon = (s: number) => {
    if (s >= ATS_SCORE_THRESHOLDS.EXCELLENT) return CheckCircle2;
    if (s >= ATS_SCORE_THRESHOLDS.GOOD) return CheckCircle2;
    if (s >= ATS_SCORE_THRESHOLDS.FAIR) return AlertCircle;
    return XCircle;
  };

  const difference = previousScore !== undefined ? score - previousScore : 0;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const ScoreIcon = getScoreIcon(score);

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="relative w-14 h-14">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              strokeWidth="8"
              className="stroke-muted"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className={getScoreRingColor(score)}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </svg>
          <span className={`absolute inset-0 flex items-center justify-center text-sm font-bold ${getScoreColor(score)}`}>
            {score}%
          </span>
        </div>
        <div>
          <p className="font-medium text-foreground">ATS Score</p>
          <p className={`text-sm ${getScoreColor(score)}`}>{getScoreLabel(score)}</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card border border-border rounded-lg p-6 shadow-md"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">ATS Compatibility Score</h3>
          <p className="text-sm text-muted-foreground">How well your resume matches the job</p>
        </div>
        <ScoreIcon className={`w-6 h-6 ${getScoreColor(score)}`} />
      </div>

      <div className="flex items-center gap-6">
        <div className="relative w-28 h-28">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              strokeWidth="8"
              className="stroke-muted"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className={getScoreRingColor(score)}
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${getScoreColor(score)}`}>{score}%</span>
          </div>
        </div>

        <div className="flex-1">
          <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium mb-2 ${
            score >= ATS_SCORE_THRESHOLDS.GOOD 
              ? 'bg-success/10 text-success' 
              : score >= ATS_SCORE_THRESHOLDS.FAIR 
                ? 'bg-warning/10 text-warning'
                : 'bg-destructive/10 text-destructive'
          }`}>
            {getScoreLabel(score)}
          </div>

          {showComparison && previousScore !== undefined && (
            <div className="flex items-center gap-2 text-sm">
              {difference > 0 ? (
                <>
                  <TrendingUp className="w-4 h-4 text-success" />
                  <span className="text-success font-medium">+{difference}% improvement</span>
                </>
              ) : difference < 0 ? (
                <>
                  <TrendingDown className="w-4 h-4 text-destructive" />
                  <span className="text-destructive font-medium">{difference}% decrease</span>
                </>
              ) : (
                <>
                  <Minus className="w-4 h-4 text-muted-foreground" />
                  <span className="text-muted-foreground">No change</span>
                </>
              )}
              <span className="text-muted-foreground">from {previousScore}%</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ATSScoreCard;
