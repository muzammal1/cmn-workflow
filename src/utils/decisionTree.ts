import { DecisionTreeResponse, PatientMedicalInfo } from '../types';

export const processDecisionTree = (medicalInfo: Partial<PatientMedicalInfo>): DecisionTreeResponse | null => {
  // Step 1: Verify physical measurements
  if (!medicalInfo.height || !medicalInfo.weight) {
    return {
      nextQuestion: 'Please confirm the patient measurements',
      field: 'measurements',
      type: 'multiselect',
      options: ['Height: 67 in', 'Weight: 103 lb'],
      required: true
    };
  }

  // Step 2: Confirm diagnosis codes
  if (!medicalInfo.diagnosisCodes) {
    const defaultDiagnoses = [
      { code: "G35", description: "Multiple Sclerosis" },
      { code: "G20.B1", description: "Parkinson's Disease" },
      { code: "Z93.3", description: "Colostomy" },
      { code: "R41.841", description: "Cognitive Communication" }
    ];
    return {
      nextQuestion: 'Please confirm the following diagnoses',
      field: 'diagnosisCodes',
      type: 'multiselect',
      options: defaultDiagnoses.map(d => `${d.code} - ${d.description}`),
      required: true
    };
  }

  // Step 3: Check for progressive disease
  if (medicalInfo.progressiveDisease === undefined) {
    return {
      nextQuestion: 'Is this a progressive disease?',
      field: 'progressiveDisease',
      type: 'boolean',
      required: true
    };
  }

  // Step 4: Check affected areas
  if (!medicalInfo.affectedAreas) {
    return {
      nextQuestion: 'Please select all affected areas',
      field: 'affectedAreas',
      type: 'multiselect',
      options: ['Bone', 'Skin', 'Muscle', 'Joint'],
      required: true
    };
  }

  // Step 5: Equipment selection based on diagnoses
  if (!medicalInfo.equipmentRequested?.type) {
    return {
      nextQuestion: 'Based on Multiple Sclerosis and Parkinson\'s diagnoses, what type of mobility equipment is needed?',
      field: 'equipmentRequested.type',
      type: 'select',
      options: [
        'Manual Wheelchair',
        'Power Wheelchair',
        'Transport Chair',
        'Walker',
        'Other'
      ],
      required: true
    };
  }

  // All required information has been collected
  return null;
};