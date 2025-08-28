import { jsPDF } from 'jspdf';
import { MCDCMNForm } from '../types';

export interface PDFGenerationOptions {
  format: 'letter' | 'a4';
  orientation: 'portrait' | 'landscape';
  includeWatermark?: boolean;
  includeSummary?: boolean;
}

export class PDFGenerator {
  static async generateMCDCMN(
    mcdCmn: MCDCMNForm, 
    options: PDFGenerationOptions = { format: 'letter', orientation: 'portrait' }
  ): Promise<Blob> {
    console.log('Generating PDF for MCD CMN:', mcdCmn);
    console.log('Options:', options);
    
    // Create new jsPDF instance
    const doc = new jsPDF({
      orientation: options.orientation,
      unit: 'mm',
      format: options.format === 'letter' ? [216, 279] : 'a4'
    });

    // Set up styling
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPosition = 25;

    // Header
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('MEDICARE CERTIFICATE OF MEDICAL NECESSITY', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('(MCD CMN Form)', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    // Section A: Patient Identification
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SECTION A: PATIENT IDENTIFICATION', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Patient Name: ${mcdCmn.patientIdentification.name}`, margin, yPosition);
    yPosition += 6;
    doc.text(`Date of Birth: ${PDFUtils.formatDate(mcdCmn.patientIdentification.dob)}`, margin, yPosition);
    yPosition += 6;
    doc.text(`Medicare Number: ${PDFUtils.formatMedicareNumber(mcdCmn.patientIdentification.medicare)}`, margin, yPosition);
    yPosition += 6;
    doc.text(`Address: ${mcdCmn.patientIdentification.address}`, margin, yPosition);
    yPosition += 12;

    // Section B: Diagnosis Information
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SECTION B: DIAGNOSIS INFORMATION', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Primary Diagnosis: ${mcdCmn.diagnosis.primary}`, margin, yPosition);
    yPosition += 6;
    doc.text(`ICD Codes: ${mcdCmn.diagnosis.icdCodes.join(', ')}`, margin, yPosition);
    yPosition += 6;
    
    if (mcdCmn.diagnosis.secondary.length > 0) {
      doc.text(`Secondary Diagnoses: ${mcdCmn.diagnosis.secondary.join(', ')}`, margin, yPosition);
      yPosition += 6;
    }
    yPosition += 6;

    // Section C: Equipment Information
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SECTION C: EQUIPMENT INFORMATION', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Equipment Description: ${mcdCmn.equipmentInformation.description}`, margin, yPosition);
    yPosition += 6;
    doc.text(`HCPCS Code: ${mcdCmn.equipmentInformation.hcpcsCode}`, margin, yPosition);
    yPosition += 8;
    
    // Medical Necessity (multiline text)
    doc.text('Medical Necessity Statement:', margin, yPosition);
    yPosition += 6;
    const medicalNecessityLines = doc.splitTextToSize(mcdCmn.equipmentInformation.medicalNecessity, pageWidth - 2 * margin);
    doc.text(medicalNecessityLines, margin + 5, yPosition);
    yPosition += medicalNecessityLines.length * 5 + 8;

    // Section D: Physician Information
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('SECTION D: PHYSICIAN INFORMATION', margin, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Physician Name: ${mcdCmn.physicianInformation.name}`, margin, yPosition);
    yPosition += 6;
    doc.text(`NPI Number: ${mcdCmn.physicianInformation.npi}`, margin, yPosition);
    yPosition += 6;
    doc.text(`Date: ${PDFUtils.formatDate(mcdCmn.physicianInformation.date)}`, margin, yPosition);
    yPosition += 6;
    doc.text(`Signature Status: ${mcdCmn.physicianInformation.signature ? 'Signed' : 'Pending Signature'}`, margin, yPosition);
    yPosition += 10;

    // Signature line
    if (mcdCmn.physicianInformation.signature) {
      doc.line(margin, yPosition, margin + 80, yPosition);
      yPosition += 5;
      doc.setFontSize(8);
      doc.text('Physician Signature', margin, yPosition);
    }

    // Footer
    yPosition = doc.internal.pageSize.getHeight() - 20;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('This document was generated electronically and is valid without a signature unless otherwise noted.', pageWidth / 2, yPosition, { align: 'center' });
    
    // Generate timestamp
    const timestamp = new Date().toLocaleString();
    doc.text(`Generated: ${timestamp}`, pageWidth / 2, yPosition + 5, { align: 'center' });

    // Convert to blob
    const pdfBlob = doc.output('blob');
    return pdfBlob;
  }

  static async downloadPDF(blob: Blob, filename: string = 'mcd-cmn.pdf'): Promise<void> {
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  static async previewPDF(blob: Blob): Promise<void> {
    // Open PDF in new window for preview
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  }
}

// Utility functions for PDF formatting
export class PDFUtils {
  static formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US');
  }

  static formatMedicareNumber(medicare: string): string {
    // Format: 1AB2-CD3-EF45
    return medicare.toUpperCase();
  }

  static formatDiagnosis(primary: string, secondary: string[]): string {
    let formatted = `Primary: ${primary}`;
    if (secondary.length > 0) {
      formatted += `\nSecondary: ${secondary.join(', ')}`;
    }
    return formatted;
  }

  static validateRequiredFields(mcdCmn: MCDCMNForm): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!mcdCmn.patientIdentification.name) {
      errors.push('Patient name is required');
    }
    
    if (!mcdCmn.patientIdentification.dob) {
      errors.push('Date of birth is required');
    }
    
    if (!mcdCmn.patientIdentification.medicare) {
      errors.push('Medicare number is required');
    }
    
    if (!mcdCmn.equipmentInformation.hcpcsCode) {
      errors.push('HCPCS code is required');
    }
    
    if (!mcdCmn.physicianInformation.name) {
      errors.push('Physician name is required');
    }
    
    if (!mcdCmn.physicianInformation.signature) {
      errors.push('Physician signature is required');
    }

    return { isValid: errors.length === 0, errors };
  }
}
