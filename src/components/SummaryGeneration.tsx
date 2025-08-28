import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle, Brain, Clock } from 'lucide-react';
import { PatientDemographics, CMNForm, CMNSummary, EquipmentItem } from '../types';

interface SummaryGenerationProps {
  demographics: PatientDemographics;
  cmnForm: CMNForm;
  selectedEquipment: EquipmentItem[];
  onSummaryComplete: (summary: CMNSummary) => void;
}

export const SummaryGeneration: React.FC<SummaryGenerationProps> = ({
  demographics,
  cmnForm,
  selectedEquipment,
  onSummaryComplete
}) => {
  const [isGenerating, setIsGenerating] = useState(true);
  const [summary, setSummary] = useState<CMNSummary | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const generationSteps = [
    'Analyzing patient information',
    'Compiling diagnosis data',
    'Evaluating functional status',
    'Creating equipment justification',
    'Generating medical necessity statement'
  ];

  useEffect(() => {
    generateSummary();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const generateSummary = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing with step-by-step updates
    for (let i = 0; i < generationSteps.length; i++) {
      setCurrentStep(i);
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    // Generate the actual summary
    const generatedSummary: CMNSummary = {
      patientSummary: generatePatientSummary(),
      diagnosisSummary: generateDiagnosisSummary(),
      functionalSummary: generateFunctionalSummary(),
      equipmentJustification: generateEquipmentJustification(),
      medicalNecessityStatement: generateMedicalNecessityStatement()
    };

    setSummary(generatedSummary);
    setIsGenerating(false);
  };

  const generatePatientSummary = (): string => {
    const age = calculateAge(demographics.dob);
    return `${demographics.patientName} is a ${age}-year-old ${demographics.sex === 'M' ? 'male' : 'female'} patient currently residing at ${demographics.facility}. The patient is under the care of Dr. ${demographics.physician}.`;
  };

  const generateDiagnosisSummary = (): string => {
    const primary = cmnForm.diagnosisInfo.primaryDiagnosis;
    const secondary = cmnForm.diagnosisInfo.secondaryDiagnoses;
    
    let summary = `Primary diagnosis: ${primary.description} (${primary.code}). `;
    
    if (secondary.length > 0) {
      summary += `Secondary diagnoses include: ${secondary.map(d => `${d.description} (${d.code})`).join(', ')}. `;
    }
    
    if (cmnForm.diagnosisInfo.isProgressive) {
      summary += 'This is a progressive condition that may worsen over time without appropriate intervention.';
    }
    
    return summary;
  };

  const generateFunctionalSummary = (): string => {
    const mobility = cmnForm.therapistSections.mobilityAssessment;
    const functional = cmnForm.therapistSections.functionalAssessment;
    
    let summary = '';
    
    if (mobility) {
      summary += `Current mobility status: ${mobility.currentMobility}. `;
      summary += `Patient requires ${mobility.assistanceLevel} assistance for mobility. `;
      
      if (mobility.fallRisk) {
        summary += 'Patient is at high risk for falls. ';
      }
    }
    
    if (functional) {
      summary += `Cognitive status: ${functional.cognitiveStatus}. `;
      summary += `Home environment: ${functional.homeEnvironment}`;
    }
    
    return summary;
  };

  const generateEquipmentJustification = (): string => {
    const equipment = selectedEquipment.filter(e => e.selected);
    const justification = cmnForm.therapistSections.equipmentJustification;
    
    let summary = `Recommended equipment: ${equipment.map(e => e.name).join(', ')}. `;
    
    if (justification) {
      summary += `Medical necessity: ${justification.medicalNecessity} `;
      summary += `Expected outcomes: ${justification.expectedOutcome}`;
    }
    
    return summary;
  };

  const generateMedicalNecessityStatement = (): string => {
    const conditions = [cmnForm.diagnosisInfo.primaryDiagnosis, ...cmnForm.diagnosisInfo.secondaryDiagnoses];
    const equipmentList = selectedEquipment.filter(e => e.selected).map(e => e.name).join(', ');
    
    return `Based on the patient's diagnosed conditions of ${conditions.map(c => c.description).join(', ')}, the prescribed ${equipmentList} is medically necessary to maintain the patient's current functional level, prevent further deterioration, and ensure safety in their home environment. This equipment will enable the patient to perform activities of daily living with appropriate support while minimizing fall risk and promoting independence within their capabilities.`;
  };

  const calculateAge = (dob: string): number => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleComplete = () => {
    if (summary) {
      onSummaryComplete(summary);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center space-x-3 mb-6">
        <Brain className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI Summary Generation</h2>
          <p className="text-gray-600">Creating comprehensive medical summary for MCD CMN</p>
        </div>
      </div>

      {isGenerating ? (
        <div className="space-y-6">
          {/* Progress indicator */}
          <div className="bg-blue-50 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
              <div>
                <p className="text-lg font-medium text-blue-900">Generating Summary</p>
                <p className="text-blue-700">{generationSteps[currentStep]}</p>
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${((currentStep + 1) / generationSteps.length) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Steps list */}
          <div className="space-y-3">
            {generationSteps.map((step, index) => (
              <div key={index} className={`flex items-center space-x-3 p-3 rounded-lg ${
                index < currentStep ? 'bg-emerald-50' :
                index === currentStep ? 'bg-blue-50' : 'bg-gray-50'
              }`}>
                {index < currentStep ? (
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                ) : index === currentStep ? (
                  <Clock className="h-5 w-5 text-blue-600 animate-pulse" />
                ) : (
                  <div className="h-5 w-5 border-2 border-gray-300 rounded-full"></div>
                )}
                <span className={`text-sm ${
                  index < currentStep ? 'text-emerald-700' :
                  index === currentStep ? 'text-blue-700' : 'text-gray-500'
                }`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : summary ? (
        <div className="space-y-6">
          {/* Success message */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="font-medium text-emerald-900">Summary Generated Successfully</p>
              <p className="text-sm text-emerald-700">Ready to populate MCD CMN form</p>
            </div>
          </div>

          {/* Summary sections */}
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Patient Summary</h4>
              <p className="text-gray-700 text-sm">{summary.patientSummary}</p>
            </div>

            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Diagnosis Summary</h4>
              <p className="text-gray-700 text-sm">{summary.diagnosisSummary}</p>
            </div>

            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Functional Summary</h4>
              <p className="text-gray-700 text-sm">{summary.functionalSummary}</p>
            </div>

            <div className="border rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-2">Equipment Justification</h4>
              <p className="text-gray-700 text-sm">{summary.equipmentJustification}</p>
            </div>

            <div className="border rounded-lg p-4 bg-yellow-50">
              <h4 className="font-semibold text-gray-900 mb-2">Medical Necessity Statement</h4>
              <p className="text-gray-700 text-sm font-medium">{summary.medicalNecessityStatement}</p>
            </div>
          </div>

          {/* Action button */}
          <div className="flex justify-end pt-6 border-t">
            <button
              onClick={handleComplete}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-lg hover:shadow-xl font-medium flex items-center space-x-2"
            >
              <span>Generate MCD CMN</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
