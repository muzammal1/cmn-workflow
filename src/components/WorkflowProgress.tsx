import React from 'react';
import { Check, FileText, Brain, ClipboardList, Send, Clock } from 'lucide-react';

interface WorkflowProgressProps {
  currentStep: 'upload' | 'extract' | 'cmn-form' | 'equipment' | 'summary' | 'mcd-cmn' | 'complete';
  completedSteps: string[];
}

const steps = [
  { id: 'upload', label: 'Face Sheet', icon: FileText },
  { id: 'extract', label: 'Data Analysis', icon: Brain },
  { id: 'cmn-form', label: 'New CMN', icon: ClipboardList },
  { id: 'equipment', label: 'Equipment (Sales)', icon: FileText },
  { id: 'summary', label: 'Summary', icon: Send },
  { id: 'mcd-cmn', label: 'MCD CMN', icon: FileText },
  { id: 'complete', label: 'Complete', icon: Check }
];

export const WorkflowProgress: React.FC<WorkflowProgressProps> = ({ currentStep, completedSteps }) => {
  const getCurrentStepIndex = () => steps.findIndex(step => step.id === currentStep);
  const currentIndex = getCurrentStepIndex();

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-6">Workflow Progress</h2>
      <div className="flex items-center justify-between overflow-x-auto">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = step.id === currentStep;
          const Icon = step.icon;
          
          return (
            <div key={step.id} className="flex items-center flex-shrink-0">
              <div className="flex flex-col items-center">
                <div className={`relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-emerald-500 border-emerald-500 text-white' 
                    : isCurrent 
                      ? 'bg-blue-500 border-blue-500 text-white animate-pulse' 
                      : 'bg-gray-100 border-gray-300 text-gray-400'
                }`}>
                  {isCompleted ? (
                    <Check className="h-6 w-6" />
                  ) : isCurrent ? (
                    <Clock className="h-6 w-6 animate-spin" />
                  ) : (
                    <Icon className="h-6 w-6" />
                  )}
                </div>
                <p className={`text-xs font-medium mt-2 text-center min-w-0 ${
                  isCompleted ? 'text-emerald-600' : isCurrent ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {step.label}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div className={`mx-4 w-12 h-0.5 transition-all duration-300 ${
                  index < currentIndex ? 'bg-emerald-500' : 'bg-gray-300'
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};