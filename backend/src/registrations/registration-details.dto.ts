import { BadRequestException } from '@nestjs/common';

export interface RegistrationDetails {
  formDate?: string;
  state?: string;
  regNo?: string;
  mobile?: string;
  hasPoliceCert?: string;
  policeCertDate?: string;
  policeCertNo?: string;
  photoUrl?: string | null;
  refCandidate?: string;
  refOtherDetail?: string;
  fullName?: string;
  fatherName?: string;
  motherName?: string;
  dob?: string;
  age?: string;
  pan?: string;
  idDocType?: string;
  idDocNumber?: string;
  voterId?: string;
  bloodGroup?: string;
  gender?: string;
  nationality?: string;
  religion?: string;
  languages?: string;
  maritalStatus?: string;
  qualification?: string;
  aadhaar?: string;
  hobbies?: string;
  otherSkills?: string;
  jobType?: string;
  driverType?: string;
  designation?: string;
  workExperience?: string;
  hasLicense?: string;
  dlNumber?: string;
  dlIssueDate?: string;
  dlValidityDate?: string;
  dlExperience?: string;
  hasBadge?: string;
  badgeNumber?: string;
  badgeDate?: string;
  altMobile1?: string;
  altMobile2?: string;
  altMobile3?: string;
  hasSangha?: string;
  sangha?: string;
  vehicleName?: string;
  vehicleRegNo?: string;
  taxiSeaterType?: string;
  taxiPermitType?: string;
  taxiPermitFromDate?: string;
  taxiPermitToDate?: string;
  vehicleModel?: string;
  taxiFcNo?: string;
  taxiFcExpiryDate?: string;
  taxiInsuranceNo?: string;
  taxiInsuranceExpiryDate?: string;
  taxiEmissionNo?: string;
  taxiEmissionExpiryDate?: string;
  presentAddress?: string;
  permanentAddress?: string;
  sameAddress?: boolean;
  addressProofUrl?: string | null;
  addressProofName?: string;
  addressProofs?: Array<{ url: string; name?: string }>;
  identityDocType?: string;
  identityDocOtherName?: string;
  identityDocs?: Array<{
    type: string;
    url: string;
    name?: string;
    mimeType?: string;
    size?: number;
  }>;
  bankProofUrl?: string | null;
  bankProofName?: string;
  employeeBranch?: string;
  employeeMobile?: string;
  employeeName?: string;
  employeeRole?: string;
  registrationFeePaid?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  upiMobile?: string;
  fam1Name?: string;
  fam1Mobile?: string;
  fam2Name?: string;
  fam2Mobile?: string;
  fam3Name?: string;
  fam3Mobile?: string;
  fam4Name?: string;
  fam4Mobile?: string;
  prevCustomer?: string;
  termsAccepted?: boolean;
  termsAcceptedAt?: string;
  termsType?: string;
  confirmed?: boolean;
}

const stringFields: Array<keyof RegistrationDetails> = [
  'formDate', 'state', 'regNo', 'mobile', 'hasPoliceCert', 'policeCertDate', 'policeCertNo',
  'refCandidate', 'refOtherDetail', 'fullName', 'fatherName', 'motherName',
  'dob', 'age', 'pan', 'idDocType', 'idDocNumber', 'voterId', 'bloodGroup', 'gender', 'nationality', 'religion',
  'identityDocType', 'identityDocOtherName',
  'languages', 'maritalStatus', 'qualification', 'aadhaar', 'hobbies',
  'otherSkills', 'jobType', 'driverType', 'designation', 'workExperience', 'hasLicense',
  'dlNumber', 'dlIssueDate', 'dlValidityDate', 'dlExperience', 'hasBadge', 'badgeNumber',
  'badgeDate', 'altMobile1', 'altMobile2', 'altMobile3', 'hasSangha',
  'sangha', 'vehicleName', 'vehicleRegNo', 'taxiSeaterType', 'vehicleModel',
  'taxiPermitType', 'taxiPermitFromDate', 'taxiPermitToDate',
  'taxiFcNo', 'taxiFcExpiryDate', 'taxiInsuranceNo', 'taxiInsuranceExpiryDate',
  'taxiEmissionNo', 'taxiEmissionExpiryDate', 'presentAddress',
  'permanentAddress', 'addressProofName', 'bankProofName', 'employeeBranch',
  'employeeMobile', 'employeeName', 'employeeRole', 'registrationFeePaid',
  'bankName', 'accountNumber', 'ifscCode', 'upiMobile', 'fam1Name',
  'fam1Mobile', 'fam2Name', 'fam2Mobile', 'fam3Name', 'fam3Mobile',
  'fam4Name', 'fam4Mobile', 'prevCustomer', 'termsAcceptedAt', 'termsType',
];

const nullableStringFields: Array<keyof RegistrationDetails> = [
  'photoUrl',
  'addressProofUrl',
  'bankProofUrl',
];

export function parseRegistrationDetails(value: unknown): RegistrationDetails {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException('registrationData must be an object containing the registration form fields.');
  }

  const details = value as Record<string, unknown>;
  for (const field of stringFields) {
    if (details[field] !== undefined && typeof details[field] !== 'string') {
      throw new BadRequestException(`${field} must be a string.`);
    }
  }
  for (const field of nullableStringFields) {
    if (details[field] !== undefined && details[field] !== null && typeof details[field] !== 'string') {
      throw new BadRequestException(`${field} must be a string or null.`);
    }
  }
  for (const field of ['sameAddress', 'termsAccepted', 'confirmed'] as const) {
    if (details[field] !== undefined && typeof details[field] !== 'boolean') {
      throw new BadRequestException(`${field} must be a boolean.`);
    }
  }

  const dlIssueDate = typeof details.dlIssueDate === 'string' ? details.dlIssueDate.trim() : '';
  const dlValidityDate = typeof details.dlValidityDate === 'string' ? details.dlValidityDate.trim() : '';

  if (dlIssueDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dlIssueDate)) {
      throw new BadRequestException('Driving Licence Issue Date must be a valid YYYY-MM-DD date.');
    }
    const now = new Date();
    const todayStr = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
    if (dlIssueDate > todayStr) {
      throw new BadRequestException('Driving Licence Issue Date cannot be in the future.');
    }
  }

  if (dlValidityDate && !/^\d{4}-\d{2}-\d{2}$/.test(dlValidityDate)) {
    throw new BadRequestException('Driving Licence Validity Date must be a valid YYYY-MM-DD date.');
  }

  if (dlIssueDate && dlValidityDate && dlValidityDate <= dlIssueDate) {
    throw new BadRequestException('Driving Licence Validity Date must be later than Issue Date.');
  }

  return details as RegistrationDetails;
}
