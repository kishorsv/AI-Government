import { GovernmentUpdate } from '../types';

export const UPDATES_DATABASE: GovernmentUpdate[] = [
  {
    id: 'upd-pm-kisan-2026',
    title: 'PM-KISAN: Mandatory e-KYC & Land Seed Verification for Next Installment',
    category: 'Eligibility Change',
    department: 'Department of Agriculture & Farmers Welfare',
    publishedDate: '2026-08-10',
    summary: 'Farmers are advised to complete Aadhaar biometric or OTP-based e-KYC and ensure Land Seeding status on pmkisan.gov.in before the upcoming 18th DBT installment disbursement.',
    officialUrl: 'https://pmkisan.gov.in',
    isUrgent: true,
    verifiedSource: {
      title: 'PM-KISAN Advisory',
      portalName: 'pmkisan.gov.in',
      url: 'https://pmkisan.gov.in',
      domain: 'pmkisan.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-08-10',
      ministryOrDepartment: 'Ministry of Agriculture & Farmers Welfare',
      verificationMethod: 'NIC_INDEXED'
    }
  },
  {
    id: 'upd-nsp-scholarship-deadline',
    title: 'National Scholarship Portal (NSP): Academic Year Registration Window Open',
    category: 'Application Deadline',
    department: 'Department of Higher Education, Ministry of Education',
    publishedDate: '2026-08-01',
    summary: 'Online applications for Pre-Matric, Post-Matric, and Central Sector Scheme of Scholarship for College and University Students are open. Student OTR (One Time Registration) is mandatory.',
    officialUrl: 'https://scholarships.gov.in',
    isUrgent: false,
    verifiedSource: {
      title: 'NSP Public Notice',
      portalName: 'scholarships.gov.in',
      url: 'https://scholarships.gov.in',
      domain: 'scholarships.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-08-01',
      ministryOrDepartment: 'Ministry of Education',
      verificationMethod: 'NIC_INDEXED'
    }
  },
  {
    id: 'upd-ayushman-senior-citizens',
    title: 'Ayushman Bharat Expands Free ₹5 Lakh Coverage to All Seniors Aged 70+',
    category: 'New Scheme',
    department: 'National Health Authority (NHA)',
    publishedDate: '2026-07-28',
    summary: 'All senior citizens aged 70 and above, regardless of family income or economic status, are now eligible for Ayushman Vay Vandana Card with standalone ₹5 Lakh annual cashless healthcare top-up.',
    officialUrl: 'https://beneficiary.nha.gov.in',
    isUrgent: true,
    verifiedSource: {
      title: 'NHA Senior Citizens Notification',
      portalName: 'beneficiary.nha.gov.in',
      url: 'https://beneficiary.nha.gov.in',
      domain: 'nha.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-28',
      ministryOrDepartment: 'Ministry of Health and Family Welfare',
      verificationMethod: 'DIRECT_GAZETTE'
    }
  },
  {
    id: 'upd-parivahan-hsrp-rule',
    title: 'MoRTH Notice: Mandatory High Security Registration Plates (HSRP) Enforcement',
    category: 'Policy Notice',
    department: 'Ministry of Road Transport & Highways',
    publishedDate: '2026-07-15',
    summary: 'Vehicle owners across all states must ensure HSRP and color-coded fuel stickers are installed via authorized state transport portals to avoid traffic compliance penalties.',
    officialUrl: 'https://parivahan.gov.in',
    isUrgent: false,
    verifiedSource: {
      title: 'Parivahan Regulatory Circular',
      portalName: 'parivahan.gov.in',
      url: 'https://parivahan.gov.in',
      domain: 'parivahan.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-15',
      ministryOrDepartment: 'Ministry of Road Transport and Highways',
      verificationMethod: 'NIC_INDEXED'
    }
  }
];
