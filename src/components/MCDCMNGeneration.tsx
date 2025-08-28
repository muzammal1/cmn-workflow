import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle, Edit3, Eye } from 'lucide-react';
import { PatientDemographics, CMNForm, CMNSummary, MCDCMNForm, EquipmentItem } from '../types';
import { PDFGenerator, PDFUtils } from '../utils/pdfGenerator';

interface MCDCMNGenerationProps {
  demographics: PatientDemographics;
  cmnForm: CMNForm;
  summary: CMNSummary;
  selectedEquipment: EquipmentItem[];
  onComplete: (mcdCmn: MCDCMNForm) => void;
}

export const MCDCMNGeneration: React.FC<MCDCMNGenerationProps> = ({
  demographics,
  cmnForm,
  summary,
  selectedEquipment,
  onComplete
}) => {
  const [isGenerating, setIsGenerating] = useState(true);
  const [mcdCmn, setMcdCmn] = useState<MCDCMNForm | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    generateMCDCMN();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const generateMCDCMN = async () => {
    setIsGenerating(true);
    
    // Simulate form generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const equipment = selectedEquipment.filter(e => e.selected)[0]; // Take first selected
    
    const generatedMCDCMN: MCDCMNForm = {
      formType: 'MCD-CMN',
      patientIdentification: {
        name: demographics.patientName,
        dob: demographics.dob,
        medicare: generateMedicareNumber(),
        address: demographics.address || demographics.facility || ''
      },
      diagnosis: {
        primary: cmnForm.diagnosisInfo.primaryDiagnosis.description,
        secondary: cmnForm.diagnosisInfo.secondaryDiagnoses.map(d => d.description),
        icdCodes: [
          cmnForm.diagnosisInfo.primaryDiagnosis.code,
          ...cmnForm.diagnosisInfo.secondaryDiagnoses.map(d => d.code)
        ]
      },
      equipmentInformation: {
        description: equipment?.description || 'Mobility assistance equipment',
        hcpcsCode: generateHCPCSCode(equipment?.name || ''),
        medicalNecessity: summary.medicalNecessityStatement
      },
      physicianInformation: {
        name: demographics.physician || '',
        npi: generateNPINumber(),
        signature: false,
        date: new Date().toISOString().split('T')[0]
      },
      generatedSummary: summary
    };
    
    setMcdCmn(generatedMCDCMN);
    setIsGenerating(false);
  };

  const generateMedicareNumber = (): string => {
    // Generate a mock Medicare number format: 1AB2-CD3-EF45
    return '1AB2-CD3-EF45';
  };

  const generateHCPCSCode = (equipmentName: string): string => {
    // Generate HCPCS codes based on equipment type
    const codes: Record<string, string> = {
      'Standard Wheelchair': 'K0001',
      'Power Wheelchair': 'K0823',
      'Walker': 'E0130'
    };
    return codes[equipmentName] || 'E1399'; // E1399 = DME, miscellaneous
  };

  const generateNPINumber = (): string => {
    // Generate a mock 10-digit NPI number
    return '1234567890';
  };

  const handleFieldChange = (section: keyof MCDCMNForm, field: string, value: string | boolean) => {
    if (!mcdCmn) return;
    
    setMcdCmn(prev => ({
      ...prev!,
      [section]: {
        ...(prev![section] as Record<string, unknown>),
        [field]: value
      }
    }));
  };

  const handleSubmit = async () => {
    if (!mcdCmn) return;
    
    setIsSubmitting(true);
    
    // Simulate submission processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    onComplete(mcdCmn);
    setIsSubmitting(false);
  };

  const generatePDF = async () => {
    if (!mcdCmn) return;

    try {
      // Validate form before PDF generation
      const validation = PDFUtils.validateRequiredFields(mcdCmn);
      if (!validation.isValid) {
        alert(`Please complete the following fields:\n• ${validation.errors.join('\n• ')}`);
        return;
      }

      // Generate PDF using the PDF generator
      const pdfBlob = await PDFGenerator.generateMCDCMN(mcdCmn, {
        format: 'letter',
        orientation: 'portrait',
        includeWatermark: false,
        includeSummary: true
      });

      // Download the PDF
      const filename = `MCD-CMN-${mcdCmn.patientIdentification.name.replace(/\s+/g, '_')}-${new Date().toISOString().split('T')[0]}.pdf`;
      await PDFGenerator.downloadPDF(pdfBlob, filename);

    } catch (error) {
      console.error('PDF generation failed:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const previewPDF = async () => {
    if (!mcdCmn) return;

    try {
      // Validate form before PDF generation
      const validation = PDFUtils.validateRequiredFields(mcdCmn);
      if (!validation.isValid) {
        alert(`Please complete the following fields:\n• ${validation.errors.join('\n• ')}`);
        return;
      }

      // Generate PDF using the PDF generator
      const pdfBlob = await PDFGenerator.generateMCDCMN(mcdCmn, {
        format: 'letter',
        orientation: 'portrait',
        includeWatermark: false,
        includeSummary: true
      });

      // Preview the PDF in new window
      await PDFGenerator.previewPDF(pdfBlob);

    } catch (error) {
      console.error('PDF preview failed:', error);
      alert('Failed to preview PDF. Please try again.');
    }
  };

  if (isGenerating) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-lg font-medium text-gray-900">Generating MCD CMN Form</p>
        <div className="space-y-2 text-gray-600 mt-4">
          <p>• Populating patient information</p>
          <p>• Formatting medical data</p>
          <p>• Creating editable form structure</p>
        </div>
      </div>
    );
  }

  if (!mcdCmn) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <FileText className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">MCD CMN Form</h2>
            <p className="text-gray-600">Medicare Certificate of Medical Necessity</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('preview')}
            className={`px-4 py-2 rounded-lg font-medium flex items-center space-x-2 ${
              viewMode === 'preview' 
                ? 'bg-blue-100 text-blue-700' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>Preview</span>
          </button>
          <button
            onClick={() => setViewMode('edit')}
            className={`px-4 py-2 rounded-lg font-medium flex items-center space-x-2 ${
              viewMode === 'edit' 
                ? 'bg-blue-100 text-blue-700' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Edit3 className="h-4 w-4" />
            <span>Edit</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Patient Identification Section */}
        <div className="border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Section A: Patient Identification</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name</label>
              {viewMode === 'edit' ? (
                <input
                  type="text"
                  value={mcdCmn.patientIdentification.name}
                  onChange={(e) => handleFieldChange('patientIdentification', 'name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="text-gray-900 font-medium">{mcdCmn.patientIdentification.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              {viewMode === 'edit' ? (
                <input
                  type="date"
                  value={mcdCmn.patientIdentification.dob}
                  onChange={(e) => handleFieldChange('patientIdentification', 'dob', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="text-gray-900 font-medium">{mcdCmn.patientIdentification.dob}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medicare Number</label>
              {viewMode === 'edit' ? (
                <input
                  type="text"
                  value={mcdCmn.patientIdentification.medicare}
                  onChange={(e) => handleFieldChange('patientIdentification', 'medicare', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="text-gray-900 font-medium">{mcdCmn.patientIdentification.medicare}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              {viewMode === 'edit' ? (
                <input
                  type="text"
                  value={mcdCmn.patientIdentification.address}
                  onChange={(e) => handleFieldChange('patientIdentification', 'address', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <p className="text-gray-900 font-medium">{mcdCmn.patientIdentification.address}</p>
              )}
            </div>
          </div>
        </div>

        {/* Diagnosis Section */}
        <div className="border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Section B: Diagnosis Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Primary Diagnosis</label>
              <p className="text-gray-900 font-medium">{mcdCmn.diagnosis.primary}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ICD Codes</label>
              <p className="text-gray-900 font-medium">{mcdCmn.diagnosis.icdCodes.join(', ')}</p>
            </div>
            {mcdCmn.diagnosis.secondary.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Diagnoses</label>
                <p className="text-gray-900">{mcdCmn.diagnosis.secondary.join(', ')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Equipment Information Section */}
        <div className="border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Section C: Equipment Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Equipment Description</label>
              <p className="text-gray-900 font-medium">{mcdCmn.equipmentInformation.description}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">HCPCS Code</label>
              <p className="text-gray-900 font-medium">{mcdCmn.equipmentInformation.hcpcsCode}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medical Necessity Statement</label>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-gray-900 text-sm">{mcdCmn.equipmentInformation.medicalNecessity}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Physician Information Section */}
        <div className="border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Section D: Physician Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Physician Name</label>
              <p className="text-gray-900 font-medium">{mcdCmn.physicianInformation.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">NPI Number</label>
              <p className="text-gray-900 font-medium">{mcdCmn.physicianInformation.npi}</p>
            </div>
            <div className="col-span-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={mcdCmn.physicianInformation.signature}
                  onChange={(e) => handleFieldChange('physicianInformation', 'signature', e.target.checked)}
                  className="text-blue-600"
                />
                <span className="text-sm font-medium text-gray-700">Physician signature obtained</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-6 border-t mt-6">
        <div className="flex space-x-3">
          <button
            onClick={previewPDF}
            className="px-6 py-3 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 font-medium flex items-center space-x-2"
          >
            <Eye className="h-5 w-5" />
            <span>Preview PDF</span>
          </button>
          
          <button
            onClick={generatePDF}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium flex items-center space-x-2"
          >
            <Download className="h-5 w-5" />
            <span>Download PDF</span>
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !mcdCmn.physicianInformation.signature}
          className={`px-8 py-3 rounded-lg font-medium flex items-center space-x-2 ${
            isSubmitting || !mcdCmn.physicianInformation.signature
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg hover:shadow-xl'
          }`}
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
              <span>Processing...</span>
            </>
          ) : (
            <>
              <CheckCircle className="h-5 w-5" />
              <span>Submit MCD CMN</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
