export interface PatientDemographics {
  patientName: string;
  dob: string;
  sex?: string;
  address?: string;
  phone?: string;
  facility?: string;
  medicalRecordNumber?: string;
  physician?: string;
  mdNpiNumber?: string;
  mdPhone?: string;
  spouseParentCaregiver?: string;
  caregiverPhone?: string;
  diagnosisCodes?: DiagnosisCode[];
  height?: string;
  weight?: string;
}

export interface DiagnosisCode {
  code: string;
  description: string;
}

// CMN Form specific to Medicare requirements
export interface CMNForm {
  // Patient Information
  patientInfo: {
    name: string;
    dob: string;
    medicare: string;
    address: string;
    phone: string;
  };
  
  // Diagnosis Information
  diagnosisInfo: {
    primaryDiagnosis: DiagnosisCode;
    secondaryDiagnoses: DiagnosisCode[];
    onsetDate?: string;
    isProgressive: boolean;
  };
  
  // Therapist Assessment Sections (filtered based on diagnosis)
  therapistSections: {
    mobilityAssessment?: {
      currentMobility: string;
      limitations: string[];
      assistanceLevel: 'independent' | 'minimal' | 'moderate' | 'maximal' | 'dependent';
      fallRisk: boolean;
    };
    
    functionalAssessment?: {
      adlStatus: Record<string, 'independent' | 'modified' | 'dependent'>;
      cognitiveStatus: 'intact' | 'mild' | 'moderate' | 'severe';
      homeEnvironment: string;
    };
    
    equipmentJustification?: {
      medicalNecessity: string;
      alternativesConsidered: string[];
      expectedOutcome: string;
    };
  };
  
  // Equipment Details (completed by Sales)
  equipmentInfo?: {
    type: string;
    make: string;
    model: string;
    specifications: Record<string, string>;
    hcpcsCode: string;
  };
  
  // Signatures and Dates
  signatures: {
    therapistName?: string;
    therapistDate?: string;
    physicianName: string;
    physicianDate?: string;
    physicianSignature?: boolean;
  };
}

// Summary for populating MCD CMN
export interface CMNSummary {
  patientSummary: string;
  diagnosisSummary: string;
  functionalSummary: string;
  equipmentJustification: string;
  medicalNecessityStatement: string;
}

// MCD CMN - Final Medicare form
export interface MCDCMNForm {
  formType: 'MCD-CMN';
  patientIdentification: {
    name: string;
    dob: string;
    medicare: string;
    address: string;
  };
  
  diagnosis: {
    primary: string;
    secondary: string[];
    icdCodes: string[];
  };
  
  equipmentInformation: {
    description: string;
    hcpcsCode: string;
    medicalNecessity: string;
  };
  
  physicianInformation: {
    name: string;
    npi: string;
    signature: boolean;
    date: string;
  };
  
  generatedSummary: CMNSummary;
  pdfPath?: string; // Path to generated PDF
}

export interface PatientMedicalInfo {
  // Physical Measurements
  height: string;
  weight: string;
  
  // Medical History
  diagnosisCodes: DiagnosisCode[];
  progressiveDisease?: boolean;
  
  // Physical Assessment
  mobilityLimitations?: string[];
  affectedAreas?: {
    bone?: boolean;
    skin?: boolean;
    muscle?: boolean;
    joint?: boolean;
  };
  
  // Equipment Details
  equipmentRequested?: {
    type: string;
    make?: string;
    model?: string;
    specifications?: {
      width?: string;
      depth?: string;
      color?: string;
    };
  };
  
  relevantSurgeries?: string[];
  recentWeightChanges?: string;
}

export interface InsuranceForm {
  patientName: string;
  dob: string;
  insuranceId: string;
  medicalCondition: string;
  medicalJustification: string;
  insuranceType: string;
  authorizationStatus: 'Pending' | 'Approved' | 'Denied' | 'Under Review';
  submissionDate: string;
  estimatedResponseTime: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  description: string;
  selected: boolean;
}

export interface WorkflowStatus {
  step: 'upload' | 'extract' | 'cmn-form' | 'equipment' | 'summary' | 'mcd-cmn' | 'complete';
  completed: string[];
  current: string;
  data: {
    demographics?: PatientDemographics;
    cmnForm?: CMNForm;
    selectedEquipment?: EquipmentItem[];
    cmnSummary?: CMNSummary;
    mcdCmn?: MCDCMNForm;
  };
  userRole?: 'therapist' | 'sales';
}

export interface DecisionTreeResponse {
  nextQuestion?: string;
  field: string;
  type: 'text' | 'boolean' | 'select' | 'multiselect' | 'date' | 'number';
  options?: string[];
  required: boolean;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
  dependsOn?: {
    field: string;
    value: string | boolean | number;
  };
}