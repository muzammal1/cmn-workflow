import React, { useState, useEffect } from 'react';
import { FileText, ArrowRight, CheckCircle, User } from 'lucide-react';
import { PatientDemographics, CMNForm } from '../types';

interface CMNFormProps {
  demographics: PatientDemographics;
  onCMNComplete: (cmnForm: CMNForm) => void;
}

export const CMNFormComponent: React.FC<CMNFormProps> = ({ demographics, onCMNComplete }) => {
  const [cmnForm, setCmnForm] = useState<Partial<CMNForm>>({
    patientInfo: {
      name: demographics.patientName,
      dob: demographics.dob,
      medicare: '',
      address: demographics.address || '',
      phone: demographics.phone || ''
    },
    diagnosisInfo: {
      primaryDiagnosis: demographics.diagnosisCodes?.[0] || { code: '', description: '' },
      secondaryDiagnoses: demographics.diagnosisCodes?.slice(1) || [],
      isProgressive: false
    },
    therapistSections: {},
    signatures: {
      physicianName: demographics.physician || ''
    }
  });

  const [currentSection, setCurrentSection] = useState<string>('diagnosis');
  const [relevantSections, setRelevantSections] = useState<string[]>([]);

  // Determine relevant sections based on diagnosis codes
  useEffect(() => {
    const sections = ['diagnosis'];
    
    if (demographics.diagnosisCodes) {
      const codes = demographics.diagnosisCodes.map(d => d.code);
      
      // Multiple Sclerosis, Parkinson's - need mobility assessment
      if (codes.includes('G35') || codes.includes('G20.B1')) {
        sections.push('mobility', 'functional');
      }
      
      // Always include equipment justification for mobility equipment
      sections.push('equipment');
    }
    
    setRelevantSections(sections);
  }, [demographics.diagnosisCodes]);

  const handleNestedFieldChange = (section: string, subsection: string, field: string, value: string | boolean) => {
    setCmnForm(prev => {
      const sectionData = prev[section as keyof CMNForm] as Record<string, unknown> || {};
      const subsectionData = (sectionData[subsection] as Record<string, unknown>) || {};
      
      return {
        ...prev,
        [section]: {
          ...sectionData,
          [subsection]: {
            ...subsectionData,
            [field]: value
          }
        }
      };
    });
  };

  const renderDiagnosisSection = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Diagnosis Information</h3>
      
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-3">Extracted Diagnoses</h4>
        {demographics.diagnosisCodes?.map((diagnosis, index) => (
          <div key={index} className="flex items-center space-x-3 mb-2">
            <input
              type="radio"
              name="primaryDiagnosis"
              checked={cmnForm.diagnosisInfo?.primaryDiagnosis?.code === diagnosis.code}
              onChange={() => handleNestedFieldChange('diagnosisInfo', 'primaryDiagnosis', 'code', diagnosis.code)}
              className="text-blue-600"
            />
            <span className="text-sm">
              <strong>{diagnosis.code}</strong> - {diagnosis.description}
              {index === 0 && <span className="text-blue-600 ml-2">(Primary)</span>}
            </span>
          </div>
        ))}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Is this a progressive disease?
        </label>
        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="isProgressive"
              checked={cmnForm.diagnosisInfo?.isProgressive === true}
              onChange={() => handleNestedFieldChange('diagnosisInfo', 'isProgressive', '', true)}
              className="text-blue-600"
            />
            <span className="ml-2">Yes</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="isProgressive"
              checked={cmnForm.diagnosisInfo?.isProgressive === false}
              onChange={() => handleNestedFieldChange('diagnosisInfo', 'isProgressive', '', false)}
              className="text-blue-600"
            />
            <span className="ml-2">No</span>
          </label>
        </div>
      </div>
    </div>
  );

  const renderMobilitySection = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <User className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Mobility Assessment (Therapist)</h3>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Current Mobility Status
        </label>
        <textarea
          value={cmnForm.therapistSections?.mobilityAssessment?.currentMobility || ''}
          onChange={(e) => handleNestedFieldChange('therapistSections', 'mobilityAssessment', 'currentMobility', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Describe patient's current mobility status..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Level of Assistance Required
        </label>
        <select
          value={cmnForm.therapistSections?.mobilityAssessment?.assistanceLevel || ''}
          onChange={(e) => handleNestedFieldChange('therapistSections', 'mobilityAssessment', 'assistanceLevel', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select assistance level...</option>
          <option value="independent">Independent</option>
          <option value="minimal">Minimal Assistance</option>
          <option value="moderate">Moderate Assistance</option>
          <option value="maximal">Maximal Assistance</option>
          <option value="dependent">Dependent</option>
        </select>
      </div>

      <div>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={cmnForm.therapistSections?.mobilityAssessment?.fallRisk || false}
            onChange={(e) => handleNestedFieldChange('therapistSections', 'mobilityAssessment', 'fallRisk', e.target.checked)}
            className="text-blue-600"
          />
          <span className="text-sm font-medium text-gray-700">Patient is at high risk for falls</span>
        </label>
      </div>
    </div>
  );

  const renderFunctionalSection = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <User className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Functional Assessment (Therapist)</h3>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cognitive Status
        </label>
        <select
          value={cmnForm.therapistSections?.functionalAssessment?.cognitiveStatus || ''}
          onChange={(e) => handleNestedFieldChange('therapistSections', 'functionalAssessment', 'cognitiveStatus', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select cognitive status...</option>
          <option value="intact">Intact</option>
          <option value="mild">Mild Impairment</option>
          <option value="moderate">Moderate Impairment</option>
          <option value="severe">Severe Impairment</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Home Environment Description
        </label>
        <textarea
          value={cmnForm.therapistSections?.functionalAssessment?.homeEnvironment || ''}
          onChange={(e) => handleNestedFieldChange('therapistSections', 'functionalAssessment', 'homeEnvironment', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Describe home environment, accessibility considerations..."
        />
      </div>
    </div>
  );

  const renderEquipmentSection = () => (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <User className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Equipment Justification (Therapist)</h3>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Medical Necessity Statement
        </label>
        <textarea
          value={cmnForm.therapistSections?.equipmentJustification?.medicalNecessity || ''}
          onChange={(e) => handleNestedFieldChange('therapistSections', 'equipmentJustification', 'medicalNecessity', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Explain why this equipment is medically necessary..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Expected Outcome
        </label>
        <textarea
          value={cmnForm.therapistSections?.equipmentJustification?.expectedOutcome || ''}
          onChange={(e) => handleNestedFieldChange('therapistSections', 'equipmentJustification', 'expectedOutcome', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Expected functional outcomes with this equipment..."
        />
      </div>
    </div>
  );

  const getCurrentSection = () => {
    switch (currentSection) {
      case 'diagnosis':
        return renderDiagnosisSection();
      case 'mobility':
        return renderMobilitySection();
      case 'functional':
        return renderFunctionalSection();
      case 'equipment':
        return renderEquipmentSection();
      default:
        return null;
    }
  };

  const isCurrentSectionComplete = () => {
    switch (currentSection) {
      case 'diagnosis':
        return cmnForm.diagnosisInfo?.primaryDiagnosis?.code && 
               cmnForm.diagnosisInfo?.isProgressive !== undefined;
      case 'mobility':
        return cmnForm.therapistSections?.mobilityAssessment?.currentMobility &&
               cmnForm.therapistSections?.mobilityAssessment?.assistanceLevel;
      case 'functional':
        return cmnForm.therapistSections?.functionalAssessment?.cognitiveStatus;
      case 'equipment':
        return cmnForm.therapistSections?.equipmentJustification?.medicalNecessity;
      default:
        return false;
    }
  };

  const handleNext = () => {
    const currentIndex = relevantSections.indexOf(currentSection);
    if (currentIndex < relevantSections.length - 1) {
      setCurrentSection(relevantSections[currentIndex + 1]);
    }
  };

  const handleComplete = () => {
    onCMNComplete(cmnForm as CMNForm);
  };

  const isLastSection = relevantSections.indexOf(currentSection) === relevantSections.length - 1;

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center space-x-3 mb-6">
        <FileText className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Certificate of Medical Necessity (CMN)</h2>
          <p className="text-gray-600">Complete relevant sections based on diagnosis codes</p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center space-x-4">
          {relevantSections.map((section, index) => {
            const isActive = section === currentSection;
            const isComplete = relevantSections.indexOf(section) < relevantSections.indexOf(currentSection);
            
            return (
              <div key={section} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  isComplete ? 'bg-emerald-500 text-white' :
                  isActive ? 'bg-blue-500 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {isComplete ? <CheckCircle className="h-4 w-4" /> : index + 1}
                </div>
                <span className={`ml-2 text-sm capitalize ${
                  isActive ? 'text-blue-600 font-medium' : 'text-gray-600'
                }`}>
                  {section}
                </span>
                {index < relevantSections.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-gray-400 mx-4" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Section Content */}
      <div className="mb-8">
        {getCurrentSection()}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-6 border-t">
        <div>
          {relevantSections.indexOf(currentSection) > 0 && (
            <button
              onClick={() => setCurrentSection(relevantSections[relevantSections.indexOf(currentSection) - 1])}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Previous
            </button>
          )}
        </div>

        <div>
          {isLastSection ? (
            <button
              onClick={handleComplete}
              disabled={!isCurrentSectionComplete()}
              className={`px-8 py-3 rounded-lg font-medium flex items-center space-x-2 ${
                isCurrentSectionComplete()
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <span>Complete CMN Form</span>
              <CheckCircle className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!isCurrentSectionComplete()}
              className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 ${
                isCurrentSectionComplete()
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              <span>Next Section</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
