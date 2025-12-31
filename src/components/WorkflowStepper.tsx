import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { WORKFLOW_STEPS } from '@/utils/constants';

const WorkflowStepper = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const currentStepIndex = WORKFLOW_STEPS.findIndex(
    (step) => step.path === location.pathname
  );

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {WORKFLOW_STEPS.map((step, index) => {
        const isCompleted = index < currentStepIndex;
        const isCurrent = index === currentStepIndex;
        const isClickable = index <= currentStepIndex;

        return (
          <div key={step.path} className="flex items-center">
            <button
              onClick={() => isClickable && navigate(step.path)}
              disabled={!isClickable}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                isCurrent
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : isCompleted
                  ? 'bg-success/10 text-success hover:bg-success/20 cursor-pointer'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              <span
                className={`flex items-center justify-center w-5 h-5 rounded-full text-xs ${
                  isCurrent
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : isCompleted
                    ? 'bg-success text-success-foreground'
                    : 'bg-muted-foreground/30 text-muted-foreground'
                }`}
              >
                {isCompleted ? <Check className="w-3 h-3" /> : step.step}
              </span>
              <span className="hidden sm:inline">{step.label}</span>
            </button>
            {index < WORKFLOW_STEPS.length - 1 && (
              <motion.div
                className={`w-8 h-0.5 mx-1 ${
                  isCompleted ? 'bg-success' : 'bg-border'
                }`}
                initial={false}
                animate={{
                  backgroundColor: isCompleted ? 'hsl(var(--success))' : 'hsl(var(--border))',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default WorkflowStepper;
