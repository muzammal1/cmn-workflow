import { PatientDemographics } from '../types';

// Document type detection
const detectDocumentType = (fileName: string): 'facesheet' | 'mobility' | 'equipment' | 'lmn' | 'unknown' => {
  fileName = fileName.toLowerCase();
  if (fileName.includes('facesheet')) return 'facesheet';
  if (fileName.includes('mobility')) return 'mobility';
  if (fileName.includes('equipment')) return 'equipment';
  if (fileName.includes('lmn') || fileName.includes('medical necessity')) return 'lmn';
  return 'unknown';
};

// Simulate OCR processing with realistic medical form data extraction
export const simulateOCRExtraction = async (file: File): Promise<PatientDemographics> => {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Detect document type
  const documentType = detectDocumentType(file.name);
  
  // Real patient data from the facesheet
  const patientData: PatientDemographics = {
    patientName: "Richard David",
    dob: "07/07/1934",
    sex: "M",
    address: "King David Post Acute",
    physician: "Dharmesh Meh",
    primaryCarePhysician: "Dharmesh Meh",
  };
  
  // Return actual patient data from the facesheet with diagnosis codes and measurements
  return {
    patientName: "Richard David",
    dob: "07/07/1934",
    sex: "M",
    facility: "King David Post Acute",
    address: "King David Post Acute",
    physician: "Dharmesh Meh",
    height: "67",
    weight: "103",
    diagnosisCodes: [
      { code: "G35", description: "Multiple Sclerosis" },
      { code: "G20.B1", description: "Parkinson's Disease" },
      { code: "Z93.3", description: "Colostomy" },
      { code: "R41.841", description: "Cognitive Communication" }
    ]
  };
};

export const validateExtractedData = (demographics: PatientDemographics): boolean => {
  return !!(demographics.patientName && demographics.dob && demographics.physician);
};