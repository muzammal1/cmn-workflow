import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { Header } from './components/Header';
import { WorkflowProgress } from './components/WorkflowProgress';
import { DocumentUpload } from './components/DocumentUpload';
import { CMNFormComponent } from './components/CMNForm';
import { EquipmentPage } from './components/EquipmentPage';
import { SummaryGeneration } from './components/SummaryGeneration';
import { MCDCMNGeneration } from './components/MCDCMNGeneration';
import { WorkflowStatus, PatientDemographics, CMNForm, EquipmentItem, CMNSummary, MCDCMNForm } from './types';

function App() {
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus>({
    step: 'upload',
    completed: [],
    current: 'Face Sheet Upload',
    data: {
      demographics: undefined,
      cmnForm: undefined,
      selectedEquipment: [],
      cmnSummary: undefined,
      mcdCmn: undefined
    }
  });

  const updateWorkflowStatus = (step: WorkflowStatus['step'], data: Partial<typeof workflowStatus.data>) => {
    setWorkflowStatus(prev => ({
      ...prev,
      step,
      completed: [...prev.completed, prev.step],
      current: getStepLabel(step),
      data: { ...prev.data, ...data }
    }));
  };

  const getStepLabel = (step: WorkflowStatus['step']): string => {
    const labels = {
      upload: 'Face Sheet Upload',
      extract: 'Data Analysis',
      'cmn-form': 'New CMN Form',
      equipment: 'Equipment Selection',
      summary: 'Summary Generation',
      'mcd-cmn': 'MCD CMN Generation',
      complete: 'Complete'
    };
    return labels[step];
  };

  const handleExtractionComplete = async (demographics: PatientDemographics) => {
    // First update to 'extract' step to show analysis
    updateWorkflowStatus('extract', { demographics });
    
    // Simulate data analysis time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Then proceed to CMN form step
    updateWorkflowStatus('cmn-form', { demographics });
  };

  const handleProcessingStart = () => {
    updateWorkflowStatus('extract', {});
  };

  const handleCMNComplete = (cmnForm: CMNForm) => {
    updateWorkflowStatus('equipment', { cmnForm });
  };

  const handleEquipmentComplete = (equipment: EquipmentItem[]) => {
    updateWorkflowStatus('summary', { selectedEquipment: equipment });
  };

  const handleSummaryComplete = (summary: CMNSummary) => {
    updateWorkflowStatus('mcd-cmn', { cmnSummary: summary });
  };

  const handleMCDCMNComplete = (mcdCmn: MCDCMNForm) => {
    updateWorkflowStatus('complete', { mcdCmn });
  };

  const resetWorkflow = () => {
    setWorkflowStatus({
      step: 'upload',
      completed: [],
      current: 'Face Sheet Upload',
      data: {
        demographics: undefined,
        cmnForm: undefined,
        selectedEquipment: [],
        cmnSummary: undefined,
        mcdCmn: undefined
      }
    });
  };

  const renderCurrentStep = () => {
    const { demographics, cmnForm, selectedEquipment, cmnSummary } = workflowStatus.data;
    
    switch (workflowStatus.step) {
      case 'upload':
        return (
          <DocumentUpload
            onExtractionComplete={handleExtractionComplete}
            onProcessingStart={handleProcessingStart}
          />
        );
      case 'extract':
        return (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-medium text-gray-900">Analyzing Face Sheet</p>
            <div className="space-y-2 text-gray-600">
              <p>• Extracting diagnosis codes</p>
              <p>• Filtering relevant CMN sections</p>
              <p>• Preparing guided form</p>
            </div>
          </div>
        );
      case 'cmn-form':
        return demographics ? (
          <CMNFormComponent
            demographics={demographics}
            onCMNComplete={handleCMNComplete}
          />
        ) : null;
      case 'equipment':
        return demographics && cmnForm ? (
          <EquipmentPage
            onEquipmentSelected={handleEquipmentComplete}
          />
        ) : null;
      case 'summary':
        return demographics && cmnForm && selectedEquipment ? (
          <SummaryGeneration
            demographics={demographics}
            cmnForm={cmnForm}
            selectedEquipment={selectedEquipment}
            onSummaryComplete={handleSummaryComplete}
          />
        ) : null;
      case 'mcd-cmn':
        return demographics && cmnForm && selectedEquipment && cmnSummary ? (
          <MCDCMNGeneration
            demographics={demographics}
            cmnForm={cmnForm}
            summary={cmnSummary}
            selectedEquipment={selectedEquipment}
            onComplete={handleMCDCMNComplete}
          />
        ) : null;
      case 'complete':
        return (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="bg-emerald-50 rounded-lg p-8 mb-6">
              <CheckCircle className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-emerald-900 mb-2">CMN Workflow Complete!</h2>
              <p className="text-emerald-700 text-lg">
                MCD CMN has been generated and is ready for submission
              </p>
            </div>
            
            <div className="space-y-4">
              <p className="text-gray-600">
                The Certificate of Medical Necessity has been successfully completed with:
              </p>
              <ul className="text-left text-gray-600 max-w-md mx-auto space-y-2">
                <li>✅ Face sheet analysis</li>
                <li>✅ CMN form completion</li>
                <li>✅ Equipment specifications</li>
                <li>✅ AI-generated summary</li>
                <li>✅ MCD CMN form ready for PDF</li>
              </ul>
            </div>
            
            <button
              onClick={resetWorkflow}
              className="mt-8 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-lg hover:shadow-xl"
            >
              Start New CMN Case
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <WorkflowProgress 
          currentStep={workflowStatus.step} 
          completedSteps={workflowStatus.completed} 
        />
        
        <div className="mb-8">
          {renderCurrentStep()}
        </div>
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              © 2025 NPL Home Medical. AI-powered automation for healthcare efficiency.
            </p>
            <div className="flex space-x-6 text-sm text-gray-500">
              <span>HIPAA Compliant</span>
              <span>•</span>
              <span>SOC 2 Certified</span>
              <span>•</span>
              <span>24/7 Support</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;