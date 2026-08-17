import { ServiceItem } from '../types';

export const SERVICES_DATABASE: ServiceItem[] = [
  {
    id: 'aadhaar-address-update',
    title: 'Aadhaar Card Online Address Update & Document Upload',
    category: 'Identity',
    department: 'Unique Identification Authority of India (UIDAI)',
    description: 'Update residential address online using valid address proof or Head of Family (HoF) consent, and upload proof of identity (PoI) / proof of address (PoA) to keep Aadhaar updated.',
    mode: 'Online (100%)',
    processingTimeDays: 7,
    officialFee: '₹50 (Free for PoI/PoA document update during promotional windows)',
    eligibility: 'Any Aadhaar holder with an active mobile number linked for OTP authentication.',
    requiredDocuments: [
      'Valid Address Proof (Electricity bill / Water bill / Rent agreement / Bank passbook / Passport / Voter ID)',
      'Aadhaar number of Head of Family (if updating through HoF method)',
      'Registered mobile number for OTP'
    ],
    stepsToApply: [
      'Log into myAadhaar Portal (myaadhaar.uidai.gov.in) with Aadhaar number and OTP',
      'Select "Address Update" -> "Update Address Online"',
      'Enter new address and upload scanned color copy of supporting document',
      'Make ₹50 online payment and download Service Request Number (SRN) receipt',
      'Track status online; updated e-Aadhaar can be downloaded once approved'
    ],
    officialPortal: 'https://myaadhaar.uidai.gov.in',
    officialSource: {
      title: 'UIDAI Official myAadhaar Portal',
      portalName: 'myaadhaar.uidai.gov.in',
      url: 'https://myaadhaar.uidai.gov.in',
      domain: 'uidai.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-15',
      ministryOrDepartment: 'Ministry of Electronics and Information Technology',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: true
  },
  {
    id: 'driving-license-sarathi',
    title: 'Learner’s & Permanent Driving Licence (DL) via Parivahan',
    category: 'Transport',
    department: 'Ministry of Road Transport and Highways (MoRTH)',
    description: 'Apply online for contactless Learner’s Licence with online Aadhaar authentication and computerized test from home, followed by permanent driving test booking at RTO.',
    mode: 'Online Application + Biometrics',
    processingTimeDays: 14,
    officialFee: '₹200 (LL) + ₹300-₹500 (DL Test & Smart Card Fee as per State RTO)',
    eligibility: 'Minimum 18 years old for Light Motor Vehicles (LMV/Cars); minimum 16 years for gearless two-wheeler up to 50cc with parental consent.',
    requiredDocuments: [
      'Age Proof (10th Marksheet / Birth Certificate / Passport)',
      'Address Proof (Aadhaar / Voter ID / Utility Bill)',
      'Medical Certificate Form 1A (for applicants above 40 years or commercial vehicles)',
      'Passport size photograph and digital signature'
    ],
    stepsToApply: [
      'Go to parivahan.gov.in and select "Drivers/ Learners License" -> Choose State',
      'Click "Apply for Learner License" -> Choose Aadhaar Authentication mode',
      'Fill personal details, upload documents and pay fee',
      'Complete online LL test tutorial and pass computer-based traffic signs test',
      'Download instant Learner License; book practical driving slot after 30 days'
    ],
    officialPortal: 'https://parivahan.gov.in',
    officialSource: {
      title: 'Parivahan Sewa Portal (MoRTH)',
      portalName: 'sarathi.parivahan.gov.in',
      url: 'https://parivahan.gov.in',
      domain: 'parivahan.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-25',
      ministryOrDepartment: 'Ministry of Road Transport and Highways',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: true
  },
  {
    id: 'passport-seva-fresh',
    title: 'Passport Application & Renewal (Passport Seva Kendra)',
    category: 'Identity',
    department: 'Consular, Passport and Visa (CPV) Division, Ministry of External Affairs',
    description: 'Online application submission, biometric slot booking, and fee payment for Normal and Tatkaal issuance of 36/60 page Indian Passport.',
    mode: 'Online Application + Biometrics',
    processingTimeDays: 15,
    officialFee: '₹1,500 (Normal - 36 pages) / ₹3,500 (Tatkaal)',
    eligibility: 'All Indian citizens by birth or naturalization.',
    requiredDocuments: [
      'Proof of Date of Birth: Birth Certificate / School Leaving Certificate / PAN Card',
      'Proof of Present Address: Aadhaar Card / Bank Passbook with photo / Electricity bill',
      'Non-ECR proof: 10th standard matriculation pass certificate / higher degree'
    ],
    stepsToApply: [
      'Register on official portal passportindia.gov.in',
      'Fill Application Form for Fresh / Reissue of Passport',
      'Pay fees online and schedule appointment at nearest PSK / Post Office PSK (POPSK)',
      'Visit PSK with original documents for biometric capture (photo, fingerprints)',
      'Police verification conducted at residence; passport delivered via India Post Speed Post'
    ],
    officialPortal: 'https://www.passportindia.gov.in',
    officialSource: {
      title: 'Passport Seva Official Portal (MEA)',
      portalName: 'passportindia.gov.in',
      url: 'https://www.passportindia.gov.in',
      domain: 'passportindia.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-08',
      ministryOrDepartment: 'Ministry of External Affairs',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: true
  },
  {
    id: 'caste-income-certificate',
    title: 'Income, Caste & Domicile Certificate via State e-District Portal',
    category: 'Certificates',
    department: 'State Revenue & District Administration (e.g. Nadakacheri / e-District / Aaple Sarkar)',
    description: 'Digitally signed Revenue Certificate verifying caste, community, family annual income, or residential domicile for education, reservations, and scheme eligibility.',
    mode: 'Online (100%)',
    processingTimeDays: 10,
    officialFee: '₹15 to ₹40 (Nominal state e-governance service charge)',
    eligibility: 'Resident of the respective state/district.',
    requiredDocuments: [
      'Aadhaar Card of applicant and parent',
      'Ration Card / Voter ID / Land Revenue Receipt (RTC/Khata)',
      'Salary Slip / Form 16 / Self-declaration Affidavit of income',
      'School TC / Transfer Certificate showing recorded caste'
    ],
    stepsToApply: [
      'Visit State e-District portal (e.g. nadakacheri.karnataka.gov.in / edistrict.delhigovt.nic.in)',
      'Select "New Certificate Application" -> Choose "Income / Caste Certificate"',
      'Enter Aadhaar number and fill family details and agricultural/non-agricultural income',
      'Revenue Inspector / Village Accountant conducts field inquiry online',
      'Tehsildar issues digitally signed QR-coded certificate downloadable from DigiLocker'
    ],
    officialPortal: 'https://serviceonline.gov.in',
    officialSource: {
      title: 'National Service Plus Portal (NIC)',
      portalName: 'serviceonline.gov.in',
      url: 'https://serviceonline.gov.in',
      domain: 'serviceonline.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-10',
      ministryOrDepartment: 'National Informatics Centre (NIC)',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: true
  },
  {
    id: 'udyam-msme-registration',
    title: 'Udyam MSME Registration (Zero Cost & Paperless)',
    category: 'Business',
    department: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    description: '100% free, paperless digital registration based on self-declaration linked with Aadhaar, PAN and GSTIN to avail priority sector bank lending, interest subsidies, and public procurement exemptions.',
    mode: 'Online (100%)',
    processingTimeDays: 2,
    officialFee: '₹0 (Government registration is strictly FREE - Beware of fake paid portals)',
    eligibility: 'Any Micro, Small or Medium enterprise in manufacturing or service sector.',
    requiredDocuments: [
      'Proprietor / Managing Partner / Director Aadhaar Number',
      'PAN Card of the business or proprietor',
      'GSTIN (Goods and Services Tax Identification Number, if mandatory under GST law)',
      'Bank Account Number and IFSC Code',
      'NIC 2/4/5-digit Business Activity Code'
    ],
    stepsToApply: [
      'Visit official portal udyamregistration.gov.in (Only official URL)',
      'Click "For New Entrepreneurs who are not Registered yet as MSME"',
      'Authenticate with Aadhaar and PAN verification from Income Tax database',
      'Enter enterprise location, bank details, investment in plant/machinery, and turnover',
      'Submit with OTP; instant Udyam Registration Number and certificate generated'
    ],
    officialPortal: 'https://udyamregistration.gov.in',
    officialSource: {
      title: 'Udyam Registration Portal (Ministry of MSME)',
      portalName: 'udyamregistration.gov.in',
      url: 'https://udyamregistration.gov.in',
      domain: 'udyamregistration.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-20',
      ministryOrDepartment: 'Ministry of Micro, Small and Medium Enterprises',
      verificationMethod: 'DIRECT_GAZETTE'
    },
    isPopular: true
  },
  {
    id: 'voter-id-form6-nvsp',
    title: 'Voter ID Card (EPIC) New Registration & Correction (ECI)',
    category: 'Identity',
    department: 'Election Commission of India (ECI)',
    description: 'Apply for fresh voter registration in Electoral Roll (Form 6), address shifting/correction (Form 8), and download digital e-EPIC card.',
    mode: 'Online (100%)',
    processingTimeDays: 21,
    officialFee: '₹0 (Free of cost)',
    eligibility: 'Indian citizen who has attained 18 years of age or qualifying on 1st Jan/April/July/Oct of current year.',
    requiredDocuments: [
      'Passport size photograph (color, white background)',
      'Proof of Age: Aadhaar / PAN / Birth Certificate / 10th Certificate',
      'Proof of Ordinary Residence: Aadhaar / Water or Electricity bill / Rent Agreement / Bank Passbook'
    ],
    stepsToApply: [
      'Visit voters.eci.gov.in or download Voter Helpline App',
      'Sign up with mobile number and click "Fill Form 6 - New Voters"',
      'Select State, District, and Parliamentary/Assembly Constituency',
      'Upload photo and address/age proofs; submit application',
      'Booth Level Officer (BLO) performs field verification; download digital e-EPIC'
    ],
    officialPortal: 'https://voters.eci.gov.in',
    officialSource: {
      title: 'Election Commission of India Voters Portal',
      portalName: 'voters.eci.gov.in',
      url: 'https://voters.eci.gov.in',
      domain: 'eci.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-12',
      ministryOrDepartment: 'Election Commission of India',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: false
  },
  {
    id: 'epfo-uan-passbook-claim',
    title: 'EPFO Member Portal: EPF Passbook, UAN & Online PF Withdrawal',
    category: 'Employment',
    department: 'Employees’ Provident Fund Organisation (EPFO), Ministry of Labour and Employment',
    description: 'Universal Account Number (UAN) passbook view, monthly EPF contribution balance check, Aadhaar-linked online PF advance claims (Form 31, 19, 10C), and pension claims.',
    mode: 'DigiLocker Integrated',
    processingTimeDays: 5,
    officialFee: '₹0 (Free of cost)',
    eligibility: 'Salaried employees enrolled in EPF scheme with activated UAN and seeded KYC.',
    requiredDocuments: [
      'Active Universal Account Number (UAN)',
      'Aadhaar seeded and verified on EPFO portal',
      'Active Bank Account with IFSC verified by employer',
      'Cancelled Cheque with account number and name clearly printed'
    ],
    stepsToApply: [
      'Log into unifiedportal-mem.epfindia.gov.in with UAN and password',
      'Verify KYC status under "Manage" -> "KYC" (Aadhaar & Bank must be APPROVED)',
      'Navigate to "Online Services" -> "Claim (Form-31, 19, 10C & 10D)"',
      'Select reason for advance (Illness / Housing / Marriage / Construction)',
      'Upload cancelled cheque image and sign with Aadhaar OTP; money credited within 3-7 days'
    ],
    officialPortal: 'https://unifiedportal-mem.epfindia.gov.in',
    officialSource: {
      title: 'EPFO Member Unified Portal',
      portalName: 'epfindia.gov.in',
      url: 'https://unifiedportal-mem.epfindia.gov.in',
      domain: 'epfindia.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-30',
      ministryOrDepartment: 'Ministry of Labour and Employment',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: true
  },
  {
    id: 'digilocker-digital-documents',
    title: 'DigiLocker: Sovereign Cloud for Digital Government Documents',
    category: 'Identity',
    department: 'Ministry of Electronics and Information Technology (MeitY)',
    description: 'Access legally valid digital documents (Driving License, Vehicle RC, Aadhaar, Class 10/12 Marksheets, Caste Certificate, Insurance Policy, Ration Card) on par with original physical documents under Rule 9A of IT Rules 2016.',
    mode: 'Online (100%)',
    processingTimeDays: 0,
    officialFee: '₹0 (Free public infrastructure)',
    eligibility: 'Any individual possessing an Indian Aadhaar number.',
    requiredDocuments: [
      'Aadhaar Number',
      'Aadhaar linked Mobile Number for OTP authentication'
    ],
    stepsToApply: [
      'Download DigiLocker App or visit digilocker.gov.in',
      'Create account using Aadhaar number and 6-digit security PIN',
      'Browse over 3,000+ government and university document issuers',
      'Pull documents using registration/roll number; stored permanently in secure cloud'
    ],
    officialPortal: 'https://www.digilocker.gov.in',
    officialSource: {
      title: 'DigiLocker Official Portal (Digital India)',
      portalName: 'digilocker.gov.in',
      url: 'https://www.digilocker.gov.in',
      domain: 'digilocker.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-22',
      ministryOrDepartment: 'Ministry of Electronics and Information Technology',
      verificationMethod: 'NIC_INDEXED'
    },
    isPopular: true
  }
];
