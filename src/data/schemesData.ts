import { Scheme } from '../types';

export const SCHEMES_DATABASE: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    hindiName: 'प्रधानमंत्री किसान सम्मान निधि',
    kannadaName: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ',
    shortDescription: 'Income support of ₹6,000 per year in three equal installments of ₹2,000 directly into bank accounts of landholding farmer families.',
    category: 'Agriculture',
    level: 'Central',
    ministry: 'Ministry of Agriculture and Farmers Welfare',
    department: 'Department of Agriculture & Farmers Welfare',
    benefits: [
      '₹6,000 per year guaranteed direct cash transfer',
      'Disbursed every 4 months in ₹2,000 tranches via DBT (Direct Benefit Transfer)',
      'Direct credit linked with Aadhaar-enabled bank accounts (AEPS)'
    ],
    eligibilityCriteria: {
      occupations: ['Farmer', 'Cultivator'],
      summary: 'All landholding farmer families having cultivable land in their names. Excludes institutional landholders, income tax payees, and constitutional post holders.',
      casteCategories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
      residenceState: ['All States & UTs']
    },
    requiredDocuments: [
      'Aadhaar Card (Mandatory)',
      'Landholding documents / RoR (Record of Rights / RTC / Patta)',
      'Active Bank Account Passbook seeded with Aadhaar',
      'Mobile Number linked with Aadhaar OTP',
      'e-KYC biometric or OTP verification'
    ],
    applicationProcess: [
      { step: 1, title: 'Check e-KYC Status', description: 'Ensure Aadhaar is linked to mobile and active bank account.' },
      { step: 2, title: 'Portal Registration', description: 'Visit pmkisan.gov.in and click on "Farmers Corner" -> "New Farmer Registration".' },
      { step: 3, title: 'Fill Land Details', description: 'Enter Village, Khasra/Khata/Survey number as per official state land records.' },
      { step: 4, title: 'State Verification', description: 'Local Patwari / Revenue Officer verifies land title online.' },
      { step: 5, title: 'DBT Transfer', description: 'Installments are credited into Aadhaar seeded bank account.' }
    ],
    officialSource: {
      title: 'PM-KISAN Central Portal',
      portalName: 'pmkisan.gov.in',
      url: 'https://pmkisan.gov.in',
      domain: 'pmkisan.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-15',
      ministryOrDepartment: 'Ministry of Agriculture and Farmers Welfare',
      verificationMethod: 'NIC_INDEXED'
    },
    tags: ['Farmers', 'Direct Cash Transfer', 'Agriculture', 'DBT', 'eKYC'],
    fundingType: '100% Central',
    isPopular: true
  },
  {
    id: 'ayushman-bharat-pmjay',
    name: 'Ayushman Bharat PM-JAY (National Health Protection Scheme)',
    hindiName: 'आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना',
    kannadaName: 'ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಪ್ರಧಾನ ಮಂತ್ರಿ ಜನ ಆರೋಗ್ಯ ಯೋಜನೆ',
    shortDescription: 'World’s largest government-funded health assurance scheme providing ₹5 Lakh per family per year for secondary and tertiary hospital care.',
    category: 'Health',
    level: 'Central',
    ministry: 'Ministry of Health and Family Welfare',
    department: 'National Health Authority (NHA)',
    benefits: [
      'Cashless and paperless access to healthcare services up to ₹5,00,000 per family per year',
      'Coverage includes 3 days pre-hospitalization and 15 days post-hospitalization expenses',
      'Covers 1,949+ medical procedures including oncology, cardiology, and orthopedics across 27,000+ empanelled hospitals',
      'No restriction on family size, age or gender'
    ],
    eligibilityCriteria: {
      incomeLimitAnnual: 250000,
      summary: 'Automatically covers families identified in Socio-Economic Caste Census (SECC 2011) and NFSA Ration Card holders. Also expanded to senior citizens 70+ years of age irrespective of income.',
      casteCategories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
      residenceState: ['All Participating States & UTs']
    },
    requiredDocuments: [
      'Aadhaar Card of each beneficiary',
      'Ration Card / BPL Card / SECC Family ID',
      'Registered Mobile Number'
    ],
    applicationProcess: [
      { step: 1, title: 'Check Eligibility', description: 'Visit beneficiary.nha.gov.in or Ayushman App to verify name in PMJAY database.' },
      { step: 2, title: 'e-KYC Verification', description: 'Authenticate using Aadhaar Face Auth, Iris, or OTP.' },
      { step: 3, title: 'Download Ayushman Card', description: 'Download PVC-ready digital Ayushman Health Card with Unique ABHA ID.' },
      { step: 4, title: 'Hospital Admission', description: 'Present card to Ayushman Mitra at any empanelled public or private hospital.' }
    ],
    officialSource: {
      title: 'National Health Authority Portal',
      portalName: 'nha.gov.in',
      url: 'https://nha.gov.in',
      domain: 'nha.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-10',
      ministryOrDepartment: 'National Health Authority',
      verificationMethod: 'DIRECT_GAZETTE'
    },
    tags: ['Health Insurance', 'Cashless Hospitalization', 'ABHA', 'NHA', 'Senior Citizens'],
    fundingType: 'Centrally Sponsored (60:40)',
    isPopular: true
  },
  {
    id: 'national-scholarship-portal',
    name: 'Post-Matric & Higher Education Scholarships (NSP)',
    hindiName: 'राष्ट्रीय छात्रवृत्ति पोर्टल (पोस्ट-मैट्रिक)',
    kannadaName: 'ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್',
    shortDescription: 'Comprehensive central scholarships covering tuition fees, maintenance allowance, and academic grants for pre-matric, post-matric, and professional students.',
    category: 'Education',
    level: 'Central',
    ministry: 'Ministry of Education & Ministry of Social Justice',
    department: 'Department of Higher Education',
    benefits: [
      'Full tuition fee reimbursement up to institutional caps',
      'Annual maintenance allowance ranging from ₹4,000 to ₹13,500 for hostellers/day scholars',
      'Merit-cum-Means scholarships for technical & professional courses (Engineering, Medical, Law)'
    ],
    eligibilityCriteria: {
      ageMin: 15,
      ageMax: 35,
      educationLevel: ['Class 11-12', 'Undergraduate', 'Postgraduate', 'PhD', 'Diploma'],
      incomeLimitAnnual: 250000,
      summary: 'Students enrolled in recognized universities/colleges with family annual income under ₹2.5 Lakh (or ₹8 Lakh for top-class college scheme). Minimum 50-60% marks in qualifying exam.',
      casteCategories: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority']
    },
    requiredDocuments: [
      'Student Aadhaar Card (Mandatory for OTR - One Time Registration)',
      'Previous Year Marksheet / Degree Certificate',
      'Valid Income Certificate issued by Revenue Authority (Tehsildar/SDM)',
      'Caste Certificate / Minority Community Declaration (if applicable)',
      'College Bonafide Certificate and Fee Receipt',
      'Student Bank Account seeded with Aadhaar (NPCI mapped)'
    ],
    applicationProcess: [
      { step: 1, title: 'NSP OTR App registration', description: 'Download NSP OTR app and complete Aadhaar Face Authentication to get OTR ID.' },
      { step: 2, title: 'Fill Application', description: 'Log in to scholarships.gov.in, select academic scheme and enter institutional details.' },
      { step: 3, title: 'Institute Verification (L1)', description: 'Nodal officer of college verifies student admission and fee status.' },
      { step: 4, title: 'District/State Verification (L2)', description: 'District Welfare Officer approves the dossier.' },
      { step: 5, title: 'PFMS DBT Credit', description: 'Scholarship credited directly to student bank account.' }
    ],
    officialSource: {
      title: 'National Scholarship Portal (NSP)',
      portalName: 'scholarships.gov.in',
      url: 'https://scholarships.gov.in',
      domain: 'scholarships.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-28',
      ministryOrDepartment: 'Ministry of Electronics & IT / Ministry of Education',
      verificationMethod: 'NIC_INDEXED'
    },
    tags: ['Scholarships', 'Students', 'Education', 'College', 'DBT', 'OTR'],
    fundingType: '100% Central',
    isPopular: true
  },
  {
    id: 'pm-mudra-yojana',
    name: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    hindiName: 'प्रधानमंत्री मुद्रा योजना',
    kannadaName: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಮುದ್ರಾ ಯೋಜನೆ',
    shortDescription: 'Collateral-free business loans up to ₹20 Lakh for non-corporate, non-farm small/micro enterprises across Shishu, Kishore, and Tarun categories.',
    category: 'Business & MSME',
    level: 'Central',
    ministry: 'Ministry of Finance',
    department: 'Department of Financial Services',
    benefits: [
      'Shishu: Loans up to ₹50,000 for early-stage micro-ventures',
      'Kishore: Loans from ₹50,001 to ₹5,00,000 for growing units',
      'Tarun: Loans from ₹5,00,001 up to ₹20,00,000 (expanded under Union Budget)',
      'No collateral security required; nominal processing fee'
    ],
    eligibilityCriteria: {
      ageMin: 18,
      ageMax: 65,
      occupations: ['Self-Employed', 'Small Business Owner', 'Artisan', 'Shopkeeper', 'MSME Entrepreneur'],
      summary: 'Any Indian citizen who has a viable business plan for a non-farm sector income-generating activity such as manufacturing, processing, trading or service sector.'
    },
    requiredDocuments: [
      'Proof of Identity: Aadhaar / Voter ID / Passport',
      'Proof of Residence: Utility bill / Aadhaar',
      'Udyam Registration Certificate (for existing MSMEs)',
      'Business Proposal / Quotation for machinery/equipment',
      'Last 6 months bank statement',
      'Passport size photographs'
    ],
    applicationProcess: [
      { step: 1, title: 'Prepare Business Plan', description: 'Draft brief project estimate and capital requirement breakdown.' },
      { step: 2, title: 'Apply on JanSamarth Portal', description: 'Visit jansamarth.in, check digital loan eligibility and submit application.' },
      { step: 3, title: 'Bank Evaluation', description: 'Partner Public/Private Sector bank reviews application and credit score.' },
      { step: 4, title: 'Disbursement', description: 'Loan disbursed into business current/savings account + MUDRA Debit Card issued.' }
    ],
    officialSource: {
      title: 'MUDRA Official Portal & JanSamarth',
      portalName: 'mudra.org.in / jansamarth.in',
      url: 'https://www.mudra.org.in',
      domain: 'mudra.org.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-05-18',
      ministryOrDepartment: 'Ministry of Finance',
      verificationMethod: 'OFFICIAL_API'
    },
    tags: ['MSME', 'Loans', 'Startups', 'Collateral-free', 'Finance'],
    fundingType: '100% Central',
    isPopular: true
  },
  {
    id: 'pm-awas-yojana-urban-gramin',
    name: 'Pradhan Mantri Awas Yojana (PMAY 2.0 / PMAY-G)',
    hindiName: 'प्रधानमंत्री आवास योजना',
    kannadaName: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಆವಾಸ್ ಯೋಜನೆ',
    shortDescription: 'Financial assistance and interest subsidy for construction of pucca houses for eligible urban and rural homeless or kutcha house dwellers.',
    category: 'Housing',
    level: 'Central',
    ministry: 'Ministry of Housing and Urban Affairs & Ministry of Rural Development',
    department: 'MoHUA / MoRD',
    benefits: [
      'Direct grant of ₹1,20,000 to ₹1,30,000 for rural house construction with 90 days MGNREGA wages',
      'Urban Interest Subsidy (CLSS): Up to ₹2.67 Lakh interest subsidy on home loans for EWS/LIG families',
      'Basic amenities provided: Toilets under Swachh Bharat, LPG connection under Ujjwala, electricity under Saubhagya'
    ],
    eligibilityCriteria: {
      incomeLimitAnnual: 600000,
      summary: 'Family must not own a pucca house anywhere in India. EWS (income up to ₹3 Lakh) and LIG (income ₹3 to ₹6 Lakh). Female head of family as sole or joint owner.',
      casteCategories: ['General', 'OBC', 'SC', 'ST', 'EWS']
    },
    requiredDocuments: [
      'Aadhaar Card of all family members',
      'Income Certificate / ITR / Salary Slip',
      'Affidavit proving no existing pucca house ownership in India',
      'Bank Account details with passbook copy',
      'Land ownership documents or allotment letter (where applicable)'
    ],
    applicationProcess: [
      { step: 1, title: 'Online Registration', description: 'Visit pmaymis.gov.in (Urban) or pmayg.nic.in (Rural via Gram Panchayat).' },
      { step: 2, title: 'Citizen Assessment', description: 'Complete citizen assessment form with biometric or Aadhaar OTP.' },
      { step: 3, title: 'Geo-tagging & Survey', description: 'Local municipal/panchayat surveyor inspects site and geo-tags location.' },
      { step: 4, title: 'Tranche Disbursement', description: 'Funds released stage-wise upon geotagged foundation, lintel, and roof completion.' }
    ],
    officialSource: {
      title: 'PMAY Urban MIS Portal',
      portalName: 'pmaymis.gov.in',
      url: 'https://pmaymis.gov.in',
      domain: 'pmaymis.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-02',
      ministryOrDepartment: 'Ministry of Housing and Urban Affairs',
      verificationMethod: 'NIC_INDEXED'
    },
    tags: ['Housing', 'Subsidy', 'Pucca House', 'Urban', 'Rural'],
    fundingType: 'Centrally Sponsored (60:40)',
    isPopular: true
  },
  {
    id: 'karnataka-gruha-lakshmi',
    name: 'Gruha Lakshmi Scheme (Karnataka Guarantee)',
    hindiName: 'गृह लक्ष्मी योजना (कर्नाटक)',
    kannadaName: 'ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ)',
    shortDescription: 'Monthly financial assistance of ₹2,000 transferred directly to the woman head of household in Karnataka to combat inflation and foster financial autonomy.',
    category: 'Women & Child',
    level: 'State',
    applicableState: 'Karnataka',
    ministry: 'Government of Karnataka',
    department: 'Department of Women and Child Development',
    benefits: [
      '₹2,000 per month continuous DBT cash support (₹24,000/year)',
      'Direct credit to bank account linked with Aadhaar (DBT Karnataka)'
    ],
    eligibilityCriteria: {
      gender: 'Female',
      residenceState: ['Karnataka'],
      summary: 'Woman designated as Head of the Family in Antyodaya (AAY), BPL or APL Ration Cards issued by Karnataka Food & Civil Supplies. Woman or husband must not be income tax or GST payees.',
      casteCategories: ['General', 'OBC', 'SC', 'ST', 'EWS']
    },
    requiredDocuments: [
      'Ration Card (BPL / APL / Antyodaya) showing woman as head of family',
      'Woman beneficiary’s Aadhaar Card',
      'Husband’s Aadhaar Card',
      'Aadhaar-seeded bank account with NPCI mapping'
    ],
    applicationProcess: [
      { step: 1, title: 'Visit Seva Sindhu / Karnataka One', description: 'Visit Seva Sindhu portal (sevasindhu.karnataka.gov.in) or nearest Grama One / Karnataka One center.' },
      { step: 2, title: 'Authentication', description: 'Enter Ration Card number and verify through Aadhaar OTP.' },
      { step: 3, title: 'Acknowledgement', description: 'Receive application acknowledgment number and SMS confirmation.' },
      { step: 4, title: 'DBT Credit', description: 'Monthly payment credited on the 20th of every month.' }
    ],
    officialSource: {
      title: 'Seva Sindhu Guarantee Scheme Portal',
      portalName: 'sevasindhu.karnataka.gov.in',
      url: 'https://sevasindhu.karnataka.gov.in',
      domain: 'sevasindhu.karnataka.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-12',
      ministryOrDepartment: 'Department of Women and Child Development, Karnataka',
      verificationMethod: 'MANUAL_AUDIT'
    },
    tags: ['Karnataka', 'Women Empowerment', 'Cash Support', 'Seva Sindhu', 'DBT'],
    fundingType: 'State Funded',
    isPopular: true
  },
  {
    id: 'karnataka-yuva-nidhi',
    name: 'Yuva Nidhi Scheme (Karnataka Guarantee)',
    hindiName: 'युवा निधि योजना (कर्नाटक)',
    kannadaName: 'ಯುವ ನಿಧಿ ಯೋಜನೆ (ಕರ್ನಾಟಕ)',
    shortDescription: 'Unemployment financial allowance of ₹3,000/month for degree holders and ₹1,500/month for diploma holders who graduated recently in Karnataka.',
    category: 'Skill & Employment',
    level: 'State',
    applicableState: 'Karnataka',
    ministry: 'Government of Karnataka',
    department: 'Department of Skill Development, Entrepreneurship and Livelihood',
    benefits: [
      '₹3,000 per month for unemployed graduates',
      '₹1,500 per month for unemployed diploma holders',
      'Assistance provided for up to 2 years or until obtaining employment/higher education admission',
      'Free access to government skill training and placement drives'
    ],
    eligibilityCriteria: {
      ageMin: 18,
      ageMax: 30,
      educationLevel: ['Diploma', 'Undergraduate', 'Postgraduate'],
      residenceState: ['Karnataka'],
      summary: 'Candidates who passed degree/diploma from recognized universities in Karnataka and remained unemployed after 6 months of graduation. Must be domicile of Karnataka for at least 6 years.'
    },
    requiredDocuments: [
      'Aadhaar Card with Karnataka address',
      'Degree / Diploma Certificate and Marks Card',
      'Karnataka Domicile / 6-year Study Certificate',
      'Self-declaration of unemployment status',
      'Aadhaar-linked Bank Account details'
    ],
    applicationProcess: [
      { step: 1, title: 'Seva Sindhu Registration', description: 'Log in to sevasindhugs.karnataka.gov.in.' },
      { step: 2, title: 'NAD / University Verification', description: 'Enter University roll number to automatically fetch degree from National Academic Depository.' },
      { step: 3, title: 'Self Declaration', description: 'Submit e-declaration confirming non-employment and non-enrollment in higher studies.' },
      { step: 4, title: 'Monthly Allowance Credit', description: 'Direct DBT payment credited upon monthly online self-declaration.' }
    ],
    officialSource: {
      title: 'Yuva Nidhi Seva Sindhu Portal',
      portalName: 'sevasindhugs.karnataka.gov.in',
      url: 'https://sevasindhugs.karnataka.gov.in',
      domain: 'sevasindhugs.karnataka.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-20',
      ministryOrDepartment: 'Skill Development Department Karnataka',
      verificationMethod: 'NIC_INDEXED'
    },
    tags: ['Karnataka', 'Youth', 'Unemployment Allowance', 'Graduates', 'Skill Development'],
    fundingType: 'State Funded',
    isPopular: true
  },
  {
    id: 'pm-surya-ghar-muft-bijli',
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    hindiName: 'पीएम सूर्य घर मुफ्त बिजली योजना',
    kannadaName: 'ಪಿಎಂ ಸೂರ್ಯ ಘರ್ ಮುಫ್ಟ್ ಬಿಜ್ಲಿ ಯೋಜನೆ',
    shortDescription: 'Subsidies up to ₹78,000 for installing rooftop solar panels to provide up to 300 units of free electricity every month for 1 Crore residential households.',
    category: 'Financial & Social Welfare',
    level: 'Central',
    ministry: 'Ministry of New and Renewable Energy (MNRE)',
    department: 'National Solar Mission',
    benefits: [
      'Direct Central Subsidy: ₹30,000 for 1 kW system; ₹60,000 for 2 kW system; ₹78,000 for 3 kW and above systems',
      'Zero or negligible electricity bills up to 300 units/month',
      'Surplus electricity fed into grid with income through Net Metering',
      'Low-interest collateral-free bank loans (around 7% interest)'
    ],
    eligibilityCriteria: {
      summary: 'Any Indian residential homeowner with roof space and an active domestic electricity connection with local DISCOM.'
    },
    requiredDocuments: [
      'Latest Electricity Bill (showing Consumer Number / CA Number)',
      'Aadhaar Card of electricity consumer',
      'Proof of Ownership / House Tax Receipt',
      'Cancelled Cheque / Bank Passbook of consumer for subsidy credit'
    ],
    applicationProcess: [
      { step: 1, title: 'National Portal Registration', description: 'Visit pmsuryaghar.gov.in, select State, DISCOM name, and Electricity Consumer Account number.' },
      { step: 2, title: 'Choose Registered Vendor', description: 'Select an MNRE-empaneled vendor to install solar panels.' },
      { step: 3, title: 'Net Meter Installation', description: 'DISCOM inspects installation and installs bi-directional Net Meter.' },
      { step: 4, title: 'Commissioning & Subsidy', description: 'Commissioning certificate generated online; central subsidy credited to bank within 30 days.' }
    ],
    officialSource: {
      title: 'National Rooftop Solar Portal',
      portalName: 'pmsuryaghar.gov.in',
      url: 'https://pmsuryaghar.gov.in',
      domain: 'pmsuryaghar.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-07-01',
      ministryOrDepartment: 'Ministry of New and Renewable Energy',
      verificationMethod: 'DIRECT_GAZETTE'
    },
    tags: ['Solar Energy', 'Free Electricity', 'Subsidy', 'Green Energy', 'Renewable'],
    fundingType: '100% Central',
    isPopular: true
  },
  {
    id: 'sukanya-samriddhi-yojana',
    name: 'Sukanya Samriddhi Yojana (Beti Bachao Beti Padhao)',
    hindiName: 'सुकन्या समृद्धि योजना',
    kannadaName: 'ಸುಕನ್ಯಾ ಸಮೃದ್ಧಿ ಯೋಜನೆ',
    shortDescription: 'High-interest (8.2% p.a.) government savings scheme for girl child with complete Triple Tax Exemption (EEE) under Section 80C for education and marriage.',
    category: 'Women & Child',
    level: 'Central',
    ministry: 'Ministry of Finance & Ministry of Women and Child Development',
    department: 'Department of Posts & Department of Economic Affairs',
    benefits: [
      'Highest sovereign guaranteed interest rate (8.2% p.a. compounded annually)',
      'Triple Tax Exemption (EEE): Deposit, Interest earned, and Maturity amount are 100% tax free',
      'Matures in 21 years or upon marriage after age 18; 50% partial withdrawal allowed for higher education after age 18'
    ],
    eligibilityCriteria: {
      ageMax: 10,
      gender: 'Female',
      summary: 'Girl child who is an Indian resident and under 10 years of age at the time of account opening. Maximum 2 accounts per family (or 3 in case of twin/triplet girl births).'
    },
    requiredDocuments: [
      'Birth Certificate of the girl child issued by Municipal / Panchayat authority',
      'Identity Proof of Parent/Guardian (Aadhaar / PAN Card)',
      'Address Proof of Guardian',
      'Medical certificate in case of twins/triplets'
    ],
    applicationProcess: [
      { step: 1, title: 'Visit Post Office or Authorized Bank', description: 'Visit any India Post branch, SBI, PNB, Canara Bank, or authorized bank.' },
      { step: 2, title: 'Fill Form SSA-1', description: 'Complete Sukanya Samriddhi account opening form with guardian and child details.' },
      { step: 3, title: 'Initial Deposit', description: 'Deposit initial amount (minimum ₹250, maximum ₹1.5 Lakh per financial year).' },
      { step: 4, title: 'Passbook Issuance', description: 'Receive SSY Passbook tracking deposits and compounding interest.' }
    ],
    officialSource: {
      title: 'India Post Savings Portal',
      portalName: 'indiapost.gov.in',
      url: 'https://www.indiapost.gov.in',
      domain: 'indiapost.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-05-30',
      ministryOrDepartment: 'Department of Posts, Ministry of Communications',
      verificationMethod: 'OFFICIAL_API'
    },
    tags: ['Girl Child', 'Tax Saving 80C', 'High Interest', 'India Post', 'Savings'],
    fundingType: '100% Central',
    isPopular: true
  },
  {
    id: 'pm-vishwakarma-scheme',
    name: 'PM Vishwakarma Scheme',
    hindiName: 'पीएम विश्वकर्मा योजना',
    kannadaName: 'ಪಿಎಂ ವಿಶ್ವಕರ್ಮ ಯೋಜನೆ',
    shortDescription: 'Holistic support for traditional artisans and craftspeople: recognition, basic & advanced skill training with ₹500/day stipend, ₹15,000 toolkit grant, and 5% interest collateral-free loans.',
    category: 'Skill & Employment',
    level: 'Central',
    ministry: 'Ministry of Micro, Small and Medium Enterprises (MSME)',
    department: 'Ministry of MSME & Ministry of Skill Development',
    benefits: [
      'PM Vishwakarma Digital Certificate and ID Card recognition',
      'Free 5-7 days basic skill training with ₹500 daily stipend',
      '₹15,000 grant as modern toolkit incentive',
      'Collateral-free enterprise loans up to ₹1 Lakh (Tranche 1) and ₹2 Lakh (Tranche 2) at concessional 5% interest rate',
      'Digital transaction incentive (₹1 per transaction up to 100 transactions/month)'
    ],
    eligibilityCriteria: {
      ageMin: 18,
      occupations: ['Carpenter', 'Blacksmith', 'Potter', 'Sculptor', 'Cobbler', 'Mason', 'Basket Weaver', 'Doll Maker', 'Barber', 'Garland Maker', 'Washerman', 'Tailor', 'Fishing Net Maker'],
      summary: 'Artisans or craftspeople working with hands and tools in one of 18 specified traditional family trades on self-employment basis. One member per family.'
    },
    requiredDocuments: [
      'Aadhaar Card and Aadhaar-linked active Mobile Number',
      'Bank Account Passbook',
      'Ration Card / Family Composition document',
      'Skill trade self-declaration'
    ],
    applicationProcess: [
      { step: 1, title: 'CSC Center Enrolment', description: 'Visit Common Service Centre (CSC) for Aadhaar biometric verification and registration on pmvishwakarma.gov.in.' },
      { step: 2, title: 'Three-Stage Verification', description: 'Stage 1: Gram Panchayat / ULB verification; Stage 2: District Implementation Committee; Stage 3: Screening Committee.' },
      { step: 3, title: 'Training & Toolkit', description: 'Attend PM Vishwakarma training center, receive digital voucher of ₹15,000 for verified toolkits.' },
      { step: 4, title: 'Credit Support', description: 'Apply for 5% enterprise loan through scheduled banks.' }
    ],
    officialSource: {
      title: 'PM Vishwakarma Central Portal',
      portalName: 'pmvishwakarma.gov.in',
      url: 'https://pmvishwakarma.gov.in',
      domain: 'pmvishwakarma.gov.in',
      isVerifiedGovDomain: true,
      lastVerifiedDate: '2026-06-18',
      ministryOrDepartment: 'Ministry of MSME',
      verificationMethod: 'NIC_INDEXED'
    },
    tags: ['Artisans', 'Craftsmen', 'MSME', 'Toolkit Grant', 'Subsidized Loan'],
    fundingType: '100% Central',
    isPopular: false
  }
];
