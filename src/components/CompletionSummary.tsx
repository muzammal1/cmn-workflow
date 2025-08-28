import React from 'react';
import { CheckCircle, Clock, FileText, Phone, Mail, RotateCcw } from 'lucide-react';
import { PatientDemographics, PatientMedicalInfo, InsuranceForm } from '../types';

interface CompletionSummaryProps {
  demographics: PatientDemographics;
  medicalInfo: PatientMedicalInfo;
  selectedEquipment: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  insuranceForm: InsuranceForm;
  onStartNew?: () => void;
}

export const CompletionSummary: React.FC<CompletionSummaryProps> = ({
  demographics,
  medicalInfo,
  insuranceForm,
  onStartNew
}) => {
  const getNextSteps = () => [
    'Insurance form has been submitted for prior authorization',
    'Patient will receive notification via phone within 24 hours',
    'Expected authorization response: ' + insuranceForm.estimatedResponseTime,
    'Follow up with patient if no response after estimated timeframe'
  ];

  const getTimesSaved = () => {
    return {
      dataEntry: '15-20 minutes',
      formPreparation: '10-15 minutes',
      errorReduction: '95% fewer errors',
      totalTimeSaved: '25-35 minutes per case'
    };
  };

  const timesSaved = getTimesSaved();
  const nextSteps = getNextSteps();

  return (
    <div className="space-y-8">
      {/* Success Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8 text-center">
        <CheckCircle className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-emerald-900 mb-2">Workflow Complete!</h2>
        <p className="text-emerald-700 text-lg">
          Insurance authorization for {demographics.patientName} has been successfully submitted
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Case Summary */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <span>Case Summary</span>
          </h3>
          
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Patient Information</h4>
              <div className="text-sm text-gray-700 space-y-1">
                <p><strong>Name:</strong> {demographics.patientName}</p>
                <p><strong>DOB:</strong> {demographics.dob}</p>
                <p><strong>Insurance ID:</strong> {insuranceForm.insuranceId}</p>
                <p><strong>Phone:</strong> {demographics.phone}</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">Medical Details</h4>
              <div className="text-sm text-gray-700 space-y-1">
                <p><strong>Condition:</strong> {insuranceForm.medicalCondition}</p>
                <p><strong>Insurance Type:</strong> {insuranceForm.insuranceType}</p>
                {demographics.physician && (
                  <p><strong>Physician:</strong> {demographics.physician}</p>
                )}
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Authorization Status</h4>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="text-blue-700">Pending Review</span>
              </div>
              <p className="text-sm text-blue-600 mt-1">
                Expected response: {insuranceForm.estimatedResponseTime}
              </p>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Next Steps</h3>
          
          <div className="space-y-3 mb-6">
            {nextSteps.map((step, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="bg-blue-100 text-blue-600 rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mt-0.5">
                  {index + 1}
                </div>
                <p className="text-gray-700 text-sm">{step}</p>
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <h4 className="font-semibold text-gray-900 mb-3">Patient Communication</h4>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <Phone className="h-4 w-4" />
                <span>Call Patient</span>
              </button>
              <button className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <Mail className="h-4 w-4" />
                <span>Send Email</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Efficiency Metrics */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Efficiency Metrics</h3>
        <div className="grid grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-emerald-600">{timesSaved.dataEntry}</div>
            <div className="text-sm text-gray-600">Data Entry Time Saved</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">{timesSaved.formPreparation}</div>
            <div className="text-sm text-gray-600">Form Prep Time Saved</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">{timesSaved.errorReduction}</div>
            <div className="text-sm text-gray-600">Error Reduction</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-orange-600">{timesSaved.totalTimeSaved}</div>
            <div className="text-sm text-gray-600">Total Time Saved</div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={onStartNew}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center space-x-2 shadow-lg hover:shadow-xl"
        >
          <RotateCcw className="h-5 w-5" />
          <span>Process Another Patient</span>
        </button>
      </div>
    </div>
  );
};