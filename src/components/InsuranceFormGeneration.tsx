import React, { useState, useEffect } from 'react';
import { FileText, Download, Send, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { PatientDemographics, PatientMedicalInfo, InsuranceForm } from '../types';

interface InsuranceFormGenerationProps {
  demographics: PatientDemographics;
  medicalInfo: PatientMedicalInfo;
  selectedEquipment: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  onComplete: (form: InsuranceForm) => void;
}

export const InsuranceFormGeneration: React.FC<InsuranceFormGenerationProps> = ({
  demographics,
  medicalInfo,
  onComplete
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [insuranceForm, setInsuranceForm] = useState<InsuranceForm | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<'pending' | 'submitted' | 'error'>('pending');

  useEffect(() => {
    generateInsuranceForm();
  }, []);

  const generateInsuranceForm = async () => {
    setIsGenerating(true);
    
    // Simulate form generation time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Construct medical condition from diagnosis codes
    const conditions = medicalInfo.diagnosisCodes.map(d => d.description).join(", ");
    
    const form: InsuranceForm = {
      patientName: demographics.patientName,
      dob: demographics.dob,
      insuranceId: medicalInfo.diagnosisCodes[0].code, // Using first diagnosis code as reference
      medicalCondition: conditions,
      medicalJustification: `Patient diagnosed with ${conditions} requiring mobility assistance equipment. ${
        medicalInfo.progressiveDisease ? 'Progressive condition requiring immediate attention.' : ''
      }`,
      insuranceType: "Medicare", // Default to Medicare, can be updated based on requirements
      authorizationStatus: 'Pending',
      submissionDate: new Date().toISOString().split('T')[0],
      estimatedResponseTime: calculateResponseTime("Medicare")
    };
    
    setInsuranceForm(form);
    setIsGenerating(false);
  };

  const calculateResponseTime = (insuranceType: string): string => {
    switch (insuranceType) {
      case 'Medicare': return '7-10 business days';
      case 'Medicaid': return '5-7 business days';
      case 'Private Insurance': return '3-5 business days';
      default: return '5-10 business days';
    }
  };

  const handleSubmit = async () => {
    if (!insuranceForm) return;
    
    setSubmissionStatus('submitted');
    
    // Simulate submission process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    onComplete(insuranceForm);
  };

  const getUrgencyLevel = () => {
    if (medicalInfo.progressiveDisease) {
      return { level: 'High', color: 'text-red-600', bgColor: 'bg-red-50' };
    } else if (medicalInfo.equipmentRequested?.type === 'Power Wheelchair') {
      return { level: 'Medium', color: 'text-yellow-600', bgColor: 'bg-yellow-50' };
    }
    return { level: 'Standard', color: 'text-blue-600', bgColor: 'bg-blue-50' };
  };

  const urgency = getUrgencyLevel();

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center space-x-3 mb-6">
        <FileText className="h-8 w-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Insurance Authorization Form</h2>
          <p className="text-gray-600">Auto-generated for {demographics.patientName}</p>
        </div>
      </div>

      {isGenerating ? (
        <div className="text-center py-12">
          <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg font-medium text-gray-900">Generating Insurance Form</p>
          <p className="text-gray-600">Processing patient and medical information...</p>
        </div>
      ) : insuranceForm ? (
        <div className="space-y-6">
          {/* Urgency Banner */}
          <div className={`${urgency.bgColor} border rounded-lg p-4`}>
            <div className="flex items-center space-x-2">
              <AlertTriangle className={`h-5 w-5 ${urgency.color}`} />
              <span className={`font-medium ${urgency.color}`}>
                {urgency.level} Priority Case
              </span>
              <span className="text-gray-600">- Expected response: {insuranceForm.estimatedResponseTime}</span>
            </div>
          </div>

          {/* Form Preview */}
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Form Preview</h3>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Patient Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Name:</span> {insuranceForm.patientName}</div>
                    <div><span className="font-medium">Date of Birth:</span> {insuranceForm.dob}</div>
                    <div><span className="font-medium">Insurance ID:</span> {insuranceForm.insuranceId}</div>
                    <div><span className="font-medium">Phone:</span> {demographics.phone}</div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Medical Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Condition:</span> {insuranceForm.medicalCondition}</div>
                    <div><span className="font-medium">Insurance:</span> {insuranceForm.insuranceType}</div>
                    <div><span className="font-medium">Status:</span> 
                      <span className="ml-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                        {insuranceForm.authorizationStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Medical Justification</h4>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700">{insuranceForm.medicalJustification}</p>
                </div>
              </div>
              
              {demographics.physician && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Prescribing Physician</h4>
                  <p className="text-sm text-gray-700">{demographics.physician}</p>
                </div>
              )}
            </div>
          </div>

          {/* Additional Details */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Form Details</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Submission Date:</span>
                <p className="font-medium">{insuranceForm.submissionDate}</p>
              </div>
              <div>
                <span className="text-blue-700">Expected Response:</span>
                <p className="font-medium">{insuranceForm.estimatedResponseTime}</p>
              </div>
              <div>
                <span className="text-blue-700">Form Type:</span>
                <p className="font-medium">Prior Authorization</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-6 border-t">
            <div className="flex space-x-3">
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </button>
              <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <span>Print Form</span>
              </button>
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={submissionStatus === 'submitted'}
              className={`px-8 py-3 rounded-lg font-medium transition-all flex items-center space-x-2 ${
                submissionStatus === 'submitted'
                  ? 'bg-emerald-600 text-white cursor-default'
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {submissionStatus === 'submitted' ? (
                <>
                  <CheckCircle className="h-5 w-5" />
                  <span>Submitted Successfully</span>
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  <span>Submit to Insurance</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};