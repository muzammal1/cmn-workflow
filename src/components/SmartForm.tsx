import React, { useState, useEffect } from 'react';
import { Brain, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { PatientDemographics, PatientMedicalInfo, DecisionTreeResponse } from '../types';
import { processDecisionTree } from '../utils/decisionTree';

interface SmartFormProps {
  demographics: PatientDemographics;
  onFormComplete: (medicalInfo: PatientMedicalInfo) => void;
}

const defaultDiagnoses = [
  { code: "G35", description: "Multiple Sclerosis" },
  { code: "G20.B1", description: "Parkinson's Disease" },
  { code: "Z93.3", description: "Colostomy" },
  { code: "R41.841", description: "Cognitive Communication" }
];

export const SmartForm: React.FC<SmartFormProps> = ({ demographics, onFormComplete }) => {
  const [medicalInfo, setMedicalInfo] = useState<Partial<PatientMedicalInfo>>({});
  const [currentDecision, setCurrentDecision] = useState<DecisionTreeResponse | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const decision = processDecisionTree(medicalInfo);
    setCurrentDecision(decision);
    
    if (!decision && 
        medicalInfo.height && 
        medicalInfo.weight && 
        medicalInfo.diagnosisCodes?.length &&
        medicalInfo.affectedAreas) {
      setIsComplete(true);
    } else {
      setIsComplete(false);
    }
  }, [medicalInfo]);

  const handleFieldChange = (field: string, value: any) => {
    setMedicalInfo(prev => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        const parentValue = prev[parent as keyof PatientMedicalInfo] || {};
        return {
          ...prev,
          [parent]: {
            ...(parentValue as { [key: string]: unknown }),
            [child]: value
          }
        };
      }
      return { ...prev, [field]: value };
    });
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const requiredFields = {
      height: "Height is required",
      weight: "Weight is required",
      diagnosisCodes: "Diagnosis codes are required",
      affectedAreas: "Affected areas must be selected"
    };

    Object.entries(requiredFields).forEach(([field, message]) => {
      if (!medicalInfo[field as keyof PatientMedicalInfo]) {
        newErrors[field] = message;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm() && isComplete) {
      onFormComplete(medicalInfo as PatientMedicalInfo);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center space-x-3 mb-6">
        <Brain className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Smart Medical Information Form</h2>
          <p className="text-gray-600">AI-guided data collection for {demographics.patientName}</p>
        </div>
      </div>

      {/* Patient Demographics Display */}
      <div className="bg-blue-50 rounded-lg p-4 mb-8">
        <h3 className="font-semibold text-blue-900 mb-3">Patient Information</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="font-medium">Name:</span> {demographics.patientName}</div>
          <div><span className="font-medium">DOB:</span> {demographics.dob}</div>
          <div><span className="font-medium">Sex:</span> {demographics.sex}</div>
          <div><span className="font-medium">Facility:</span> {demographics.facility}</div>
          <div><span className="font-medium">Physician:</span> {demographics.physician}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Physical Measurements */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Height (inches) *
            </label>
            <input
              type="text"
              value={medicalInfo.height || ''}
              onChange={(e) => handleFieldChange('height', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.height ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="67"
            />
            {errors.height && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.height}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Weight (lbs) *
            </label>
            <input
              type="text"
              value={medicalInfo.weight || ''}
              onChange={(e) => handleFieldChange('weight', e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.weight ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="103"
            />
            {errors.weight && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-4 w-4 mr-1" />
                {errors.weight}
              </p>
            )}
          </div>
        </div>

        {/* Dynamic Decision Tree Questions */}
        {currentDecision && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <Brain className="h-6 w-6 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-yellow-900 mb-3">AI Assistant Question</h4>
                <p className="text-yellow-800 mb-4">{currentDecision.nextQuestion}</p>
                
                {currentDecision.type === 'boolean' ? (
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => handleFieldChange(currentDecision.field, true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFieldChange(currentDecision.field, false)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      No
                    </button>
                  </div>
                ) : currentDecision.type === 'multiselect' ? (
                  <div className="space-y-2">
                    {currentDecision.options?.map((option) => (
                      <label key={option} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          onChange={(e) => {
                            const field = currentDecision.field;
                            const currentValues = medicalInfo[field as keyof typeof medicalInfo] as string[] || [];
                            if (e.target.checked) {
                              handleFieldChange(field, [...currentValues, option]);
                            } else {
                              handleFieldChange(field, currentValues.filter(v => v !== option));
                            }
                          }}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300"
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <select
                    onChange={(e) => handleFieldChange(currentDecision.field, e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select an option...</option>
                    {currentDecision.options?.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Form Completion Status */}
        {isComplete && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="font-medium text-emerald-900">Form Complete</p>
              <p className="text-sm text-emerald-700">All required information has been collected</p>
            </div>
          </div>
        )}

        {/* Form Completion Status */}
        {isComplete && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center space-x-3">
            <CheckCircle className="h-6 w-6 text-emerald-600" />
            <div>
              <p className="font-medium text-emerald-900">All Required Information Collected</p>
              <p className="text-sm text-emerald-700">Ready to proceed to equipment selection</p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <button
            type="submit"
            // disabled={!isComplete}
            className={`px-8 py-3 rounded-lg font-medium transition-all flex items-center space-x-2 ${
              // isComplete ?
                'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                // : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`
          }
          >
            <span>Continue to Equipment Selection</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
};