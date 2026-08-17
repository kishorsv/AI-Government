export interface MinistryInfo {
  id: string;
  name: string;
  shortCode: string;
  headquarters: string;
  website: string;
  keyDepartments: {
    name: string;
    description: string;
    portalUrl: string;
  }[];
  statutoryBodies: string[];
  helpline: string;
}

export const MINISTRIES_DATABASE: MinistryInfo[] = [
  {
    id: 'meity',
    name: 'Ministry of Electronics and Information Technology (MeitY)',
    shortCode: 'MeitY',
    headquarters: 'Electronics Niketan, 6, CGO Complex, Lodhi Road, New Delhi',
    website: 'https://meity.gov.in',
    keyDepartments: [
      { name: 'National Informatics Centre (NIC)', description: 'Government cloud and e-governance solutions across India', portalUrl: 'https://www.nic.in' },
      { name: 'Digital India Corporation', description: 'Citizen-centric digital delivery platforms (DigiLocker, UMANG)', portalUrl: 'https://digitalindia.gov.in' },
      { name: 'Unique Identification Authority of India (UIDAI)', description: 'Sovereign digital identity & Aadhaar authentication', portalUrl: 'https://uidai.gov.in' }
    ],
    statutoryBodies: ['UIDAI', 'CERT-In', 'STPI', 'CDAC', 'NIXI'],
    helpline: '011-24360199 / 1947'
  },
  {
    id: 'mohfw',
    name: 'Ministry of Health and Family Welfare (MoHFW)',
    shortCode: 'MoHFW',
    headquarters: 'Nirman Bhawan, Maulana Azad Road, New Delhi',
    website: 'https://mohfw.gov.in',
    keyDepartments: [
      { name: 'National Health Authority (NHA)', description: 'Implements Ayushman Bharat PM-JAY and Ayushman Bharat Digital Mission (ABDM)', portalUrl: 'https://nha.gov.in' },
      { name: 'Directorate General of Health Services (DGHS)', description: 'Public health, disease surveillance and medical education', portalUrl: 'https://dghs.gov.in' },
      { name: 'National Health Mission (NHM)', description: 'Rural and urban healthcare infrastructure strengthening', portalUrl: 'https://nhm.gov.in' }
    ],
    statutoryBodies: ['NHA', 'ICMR', 'AIIMS', 'FSSAI', 'CDSCO'],
    helpline: '1075 (National Health Helpline) / 14555'
  },
  {
    id: 'mof',
    name: 'Ministry of Finance (MoF)',
    shortCode: 'MoF',
    headquarters: 'North Block, Central Secretariat, New Delhi',
    website: 'https://finmin.nic.in',
    keyDepartments: [
      { name: 'Department of Revenue (CBDT & CBIC)', description: 'Income Tax and Goods and Services Tax (GST) administration', portalUrl: 'https://incometax.gov.in' },
      { name: 'Department of Financial Services (DFS)', description: 'Banking, insurance, pension reforms and public lending schemes (MUDRA, PMJDY)', portalUrl: 'https://financialservices.gov.in' },
      { name: 'Department of Economic Affairs', description: 'Union Budget formulation and capital market policies', portalUrl: 'https://dea.gov.in' }
    ],
    statutoryBodies: ['RBI', 'SEBI', 'IRDAI', 'PFRDA', 'CBDT', 'CBIC'],
    helpline: '1800-180-1961 (Income Tax) / 1800-103-0025'
  },
  {
    id: 'moe',
    name: 'Ministry of Education (MoE)',
    shortCode: 'MoE',
    headquarters: 'Shastri Bhawan, Dr. Rajendra Prasad Road, New Delhi',
    website: 'https://www.education.gov.in',
    keyDepartments: [
      { name: 'Department of Higher Education', description: 'University policy, UGC, AICTE, IITs, IIMs, and National Scholarship Portal', portalUrl: 'https://scholarships.gov.in' },
      { name: 'Department of School Education & Literacy', description: 'Samagra Shiksha, PM SHRI Schools, and CBSE', portalUrl: 'https://dsel.education.gov.in' }
    ],
    statutoryBodies: ['UGC', 'AICTE', 'CBSE', 'NCERT', 'NTA'],
    helpline: '011-23383936 / 0120-6619540 (NSP Helpdesk)'
  },
  {
    id: 'morth',
    name: 'Ministry of Road Transport and Highways (MoRTH)',
    shortCode: 'MoRTH',
    headquarters: 'Transport Bhawan, 1, Parliament Street, New Delhi',
    website: 'https://morth.nic.in',
    keyDepartments: [
      { name: 'Parivahan Sewa (Sarathi & Vahan)', description: 'National digital registry for Driving Licenses, Vehicle Registrations, and FASTag', portalUrl: 'https://parivahan.gov.in' },
      { name: 'National Highways Authority of India (NHAI)', description: 'National highway corridors and expressways development', portalUrl: 'https://nhai.gov.in' }
    ],
    statutoryBodies: ['NHAI', 'NHIDCL', 'IAHE'],
    helpline: '0120-2459169 / 1033 (National Highway Emergency)'
  }
];

export const STATES_DATABASE = [
  {
    code: 'KA',
    name: 'Karnataka',
    capital: 'Bengaluru',
    portal: 'https://karnataka.gov.in',
    servicesPortal: 'https://sevasindhu.karnataka.gov.in',
    landRecordsPortal: 'https://landrecords.karnataka.gov.in (Bhoomi)',
    helpline: '1902 (Janaspandana) / 080-44554455',
    activeSchemesCount: 148,
    activeServicesCount: 820,
    popularSchemes: ['Gruha Lakshmi (₹2,000/mo)', 'Yuva Nidhi (Unemployment allowance)', 'Gruha Jyothi (Free 200 units power)', 'Shakti (Free bus travel for women)', 'Annabhagya'],
    districtsCount: 31
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    capital: 'Mumbai',
    portal: 'https://maharashtra.gov.in',
    servicesPortal: 'https://aaplesarkar.mahaonline.gov.in',
    landRecordsPortal: 'https://bhulekh.mahabhumi.gov.in (Mahabhulekh)',
    helpline: '1800-120-8040 (Aaple Sarkar)',
    activeSchemesCount: 162,
    activeServicesCount: 790,
    popularSchemes: ['Majhi Ladki Bahin Yojana', 'Mahatma Jyotirao Phule Jan Arogya Yojana', 'Namo Shetkari Mahasanman Nidhi', 'Sanjay Gandhi Niradhar Yojana'],
    districtsCount: 36
  },
  {
    code: 'DL',
    name: 'Delhi (NCT)',
    capital: 'New Delhi',
    portal: 'https://delhi.gov.in',
    servicesPortal: 'https://edistrict.delhigovt.nic.in',
    landRecordsPortal: 'https://dlrc.delhigovt.nic.in',
    helpline: '1076 (Doorstep Delivery of Public Services)',
    activeSchemesCount: 94,
    activeServicesCount: 450,
    popularSchemes: ['Mukhyamantri Vidyarthi Pratibha Yojana', 'Delhi Free Lifeline Water Scheme', 'Farishtey Dilli Ke', 'Doorstep Delivery of 100+ Public Services'],
    districtsCount: 11
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    capital: 'Chennai',
    portal: 'https://tn.gov.in',
    servicesPortal: 'https://tnesevai.tn.gov.in',
    landRecordsPortal: 'https://eservices.tn.gov.in (Patta Chitta)',
    helpline: '1100 (CM Helpline)',
    activeSchemesCount: 155,
    activeServicesCount: 710,
    popularSchemes: ['Kalaignar Magalir Urimai Thittam (₹1,000/mo)', 'Pudhumai Penn Scheme (Higher Education assistance)', 'Chief Minister Comprehensive Health Insurance (CMCHIS)'],
    districtsCount: 38
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    capital: 'Lucknow',
    portal: 'https://up.gov.in',
    servicesPortal: 'https://edistrict.up.gov.in',
    landRecordsPortal: 'https://upbhulekh.gov.in (Bhulekh)',
    helpline: '1076 (CM Helpline UP)',
    activeSchemesCount: 180,
    activeServicesCount: 920,
    popularSchemes: ['Mukhyamantri Kanya Sumangala Yojana', 'UP Scholarship & Fee Reimbursement', 'UP Kisan Karj Mafi', 'One District One Product (ODOP)'],
    districtsCount: 75
  },
  {
    code: 'TG',
    name: 'Telangana',
    capital: 'Hyderabad',
    portal: 'https://telangana.gov.in',
    servicesPortal: 'https://meeseva.telangana.gov.in',
    landRecordsPortal: 'https://dharani.telangana.gov.in (Dharani Portal)',
    helpline: '040-48566666 (MeeSeva)',
    activeSchemesCount: 130,
    activeServicesCount: 680,
    popularSchemes: ['Mahalakshmi Scheme (₹2,500/mo & Free Bus)', 'Rythu Bharosa', 'Arogyasri Health Scheme', 'Gruha Jyothi Scheme'],
    districtsCount: 33
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    capital: 'Gandhinagar',
    portal: 'https://gujaratindia.gov.in',
    servicesPortal: 'https://digitalgujarat.gov.in',
    landRecordsPortal: 'https://anyror.gujarat.gov.in (AnyRoR)',
    helpline: '1800-233-5500',
    activeSchemesCount: 140,
    activeServicesCount: 650,
    popularSchemes: ['Mukhyamantri Amrutam (MA Yojana)', 'MYSY (Mukhyamantri Yuva Swavalamban Yojana)', 'Kisan Suryodaya Yojana'],
    districtsCount: 33
  }
];
