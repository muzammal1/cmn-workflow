import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { PatientDemographics } from '../types';
import { simulateOCRExtraction, validateExtractedData } from '../utils/ocrSimulation';

interface DocumentUploadProps {
  onExtractionComplete: (demographics: PatientDemographics) => void;
  onProcessingStart: () => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ 
  onExtractionComplete, 
  onProcessingStart 
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [extractionError, setExtractionError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!file.type.includes('pdf') && !file.type.includes('image')) {
      setExtractionError('Please upload a PDF or image file');
      return;
    }

    setUploadedFile(file);
    setIsProcessing(true);
    setExtractionError(null);
    onProcessingStart();

    try {
      const demographics = await simulateOCRExtraction(file);
      
      if (validateExtractedData(demographics)) {
        onExtractionComplete(demographics);
      } else {
        setExtractionError('Failed to extract complete patient information. Please check document quality.');
      }
    } catch (error) {
      setExtractionError('OCR processing failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      <div className="text-center mb-6">
        <FileText className="h-12 w-12 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Referral Form</h2>
        <p className="text-gray-600">Upload a patient referral form for automated data extraction</p>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          isDragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileSelect}
          className="absolute inset-0 opacity-0 cursor-pointer"
          disabled={isProcessing}
        />
        
        <div className="space-y-4">
          <Upload className={`h-16 w-16 mx-auto transition-colors duration-300 ${
            isDragOver ? 'text-blue-500' : 'text-gray-400'
          }`} />
          
          {isProcessing ? (
            <div className="space-y-2">
              <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
              <p className="text-blue-600 font-medium">Processing document with OCR...</p>
              <p className="text-sm text-gray-500">Extracting patient demographics</p>
            </div>
          ) : uploadedFile ? (
            <div className="space-y-2">
              <CheckCircle className="h-8 w-8 text-emerald-500 mx-auto" />
              <p className="text-emerald-600 font-medium">File uploaded successfully</p>
              <p className="text-sm text-gray-500">{uploadedFile.name}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-lg font-medium text-gray-900">
                Drop your referral form here, or <span className="text-blue-600">browse</span>
              </p>
              <p className="text-sm text-gray-500">Supports PDF, JPG, PNG files up to 10MB</p>
            </div>
          )}
        </div>
      </div>

      {extractionError && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700">{extractionError}</p>
        </div>
      )}

      <div className="mt-6 text-center">
        <div className="inline-flex items-center space-x-2 text-sm text-gray-500">
          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
          <span>AI-powered OCR extraction</span>
          <div className="w-1 h-4 border-l border-gray-300 mx-2"></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <span>HIPAA compliant processing</span>
        </div>
      </div>
    </div>
  );
};