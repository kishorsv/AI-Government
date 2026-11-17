export type Language = 'en' | 'hi' | 'kn' | 'ta' | 'te' | 'ml';

export type ActiveTab =
  | 'home'
  | 'assistant'
  | 'action-agent'
  | 'civicpulse'
  | 'resolution'
  | 'schemes'
  | 'matcher'
  | 'services'
  | 'offices'
  | 'map'
  | 'data'
  | 'document'
  | 'directory'
  | 'updates'
  | 'dashboard'
  | 'admin';

export interface OfficialSource {
  title: string;
  portalName: string;
  url: string;
  domain: string;
  isVerifiedGovDomain: boolean;
  lastVerifiedDate: string;
  ministryOrDepartment: string;
  verificationMethod: 'NIC_INDEXED' | 'DIRECT_GAZETTE' | 'OFFICIAL_API' | 'MANUAL_AUDIT';
}

export interface Scheme {
  id: string;
  name: string;
  hindiName?: string;
  kannadaName?: string;
  shortDescription: string;
  category:
    | 'Agriculture'
    | 'Education'
    | 'Health'
    | 'Housing'
    | 'Financial & Social Welfare'
    | 'Skill & Employment'
    | 'Women & Child'
    | 'Business & MSME';
  level: 'Central' | 'State';
  applicableState?: string;
  ministry: string;
  department: string;
  benefits: string[];
  eligibilityCriteria: {
    ageMin?: number;
    ageMax?: number;
    educationLevel?: string[];
    occupations?: string[];
    incomeLimitAnnual?: number;
    gender?: 'All' | 'Female' | 'Male' | 'Transgender';
    casteCategories?: string[];
    residenceState?: string[];
    summary: string;
  };
  requiredDocuments: string[];
  applicationProcess: {
    step: number;
    title: string;
    description: string;
  }[];
  officialSource: OfficialSource;
  tags: string[];
  fundingType: '100% Central' | 'Centrally Sponsored (60:40)' | 'State Funded';
  isPopular?: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  category:
    | 'Identity'
    | 'Education'
    | 'Employment'
    | 'Transport'
    | 'Agriculture'
    | 'Health'
    | 'Housing'
    | 'Business'
    | 'Social Welfare'
    | 'Certificates'
    | 'Tax'
    | 'Legal';
  department: string;
  description: string;
  mode: 'Online (100%)' | 'Online Application + Biometrics' | 'Physical Counter' | 'DigiLocker Integrated';
  processingTimeDays: number;
  officialFee: string;
  eligibility: string;
  requiredDocuments: string[];
  stepsToApply: string[];
  officialPortal: string;
  officialSource: OfficialSource;
  isPopular?: boolean;
}

export interface GovernmentOffice {
  id: string;
  name: string;
  type:
    | 'RTO'
    | 'Passport Seva Kendra'
    | 'Aadhaar Seva Kendra'
    | 'Tehsildar / Taluk Office'
    | 'Sub-Registrar'
    | 'District Collectorate'
    | 'Post Office Seva';
  city: string;
  district: string;
  state: string;
  pincode: string;
  address: string;
  lat: number;
  lng: number;
  servicesOffered: string[];
  workingHours: string;
  contactNumber: string;
  helplineEmail: string;
  officialWebsite: string;
  appointmentRequired: boolean;
}

export interface PublicDataset {
  id: string;
  title: string;
  department: string;
  ministry: string;
  category: string;
  description: string;
  updateFrequency: string;
  lastUpdated: string;
  sourceUrl: string;
  dataPoints: {
    period: string;
    value: number;
    metricLabel: string;
    secondaryValue?: number;
    secondaryLabel?: string;
  }[];
  summaryInsights: string[];
}

export interface GovernmentUpdate {
  id: string;
  title: string;
  category: 'New Scheme' | 'Application Deadline' | 'Eligibility Change' | 'Portal Update' | 'Policy Notice';
  department: string;
  publishedDate: string;
  summary: string;
  officialUrl: string;
  isUrgent?: boolean;
  applicableState?: string;
  verifiedSource: OfficialSource;
}

export interface UserProfile {
  name: string;
  state: string;
  district: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  education: string;
  occupation: string;
  annualIncome: number;
  category: 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';
  isStudent: boolean;
  isFarmer: boolean;
  hasDisability: boolean;
  ownsLand: boolean;
  declaredDocuments?: string[];
}

export interface SchemeMatchResult {
  scheme: Scheme;
  matchScore: number; // 0 - 100
  matchLevel: 'STRONG' | 'CONDITIONAL' | 'INSUFFICIENT_INFO';
  matchedReasons: string[];
  missingOrUnverifiedCriteria: string[];
  missingDocuments?: string[];
}

export interface GroundingLink {
  title: string;
  uri: string;
}

export interface AIChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  language?: Language;
  structuredCard?: {
    schemeName?: string;
    simpleExplanation: string;
    relevanceReason: string;
    publishedEligibility: string[];
    requiredDocuments: string[];
    stepByStepProcess: string[];
    officialSource: OfficialSource;
    caveatsAndDisclaimer: string;
  };
  sources?: OfficialSource[];
  groundingLinks?: GroundingLink[];
  suggestedQuestions?: string[];
  isThinking?: boolean;
}

export interface DocumentAnalysisResult {
  fileName: string;
  identifiedDocumentType: string;
  issuingAuthority: string;
  documentCategory?: string;
  expiryDate?: string;
  isExpiredOrExpiringSoon?: boolean;
  readinessScore?: number;
  visibleExtractedFields: { [key: string]: string };
  keyClausesExplained: { clause: string; simpleExplanation: string }[];
  potentialIssuesOrMissingFields: string[];
  documentChecklist?: string[];
  personalizedInstructions?: string[];
  recommendedQuestionsToAskAuthority: string[];
  officialVerificationPortal: string;
  disclaimer: string;
}

export interface AdminAuditLog {
  id: string;
  timestamp: string;
  action: 'SOURCE_VERIFIED' | 'SCHEME_PUBLISHED' | 'DATASET_INDEXED' | 'SECURITY_SCAN';
  targetItem: string;
  auditor: string;
  verificationHash: string;
  status: 'APPROVED' | 'PENDING_REVIEW' | 'FLAGGED';
}

export type SchemeRating = 'relevant' | 'not_relevant';

export interface SchemeFeedbackEntry {
  schemeId: string;
  schemeName: string;
  rating: SchemeRating;
  timestamp: string;
  category: string;
  tags: string[];
}

// -------- GOVAI NEXUS New Innovation Module Types --------

export type CivicCategory =
  | 'water_leakage'
  | 'road_pothole'
  | 'drainage_blockage'
  | 'streetlight_failure'
  | 'waste_management'
  | 'service_interruption';

export type CivicSeverity = 'low' | 'medium' | 'high' | 'critical';

export type CivicSourceType = 'citizen_unverified' | 'verified' | 'ai_prediction';

export type CivicStatus =
  | 'reported'
  | 'under_review'
  | 'in_progress'
  | 'resolved'
  | 'reassessment_requested'
  | 'closed_verified';

export interface CivicReport {
  id: string;
  uid: string;
  reporterName?: string;
  title: string;
  description: string;
  category: CivicCategory;
  severity: CivicSeverity;
  lat: number;
  lng: number;
  address: string;
  district: string;
  state: string;
  sourceType: CivicSourceType;
  status: CivicStatus;
  visibility: 'public';
  imagePreview?: string;
  duplicateClusterId?: string;
  aiClassification?: string;
  aiPriorityScore?: number;
  isRecurring?: boolean;
  jurisdictionAuthority?: string;
  upvoteCount: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface CivicTimelineEntry {
  id: string;
  reportId: string;
  uid: string;
  authorName: string;
  reportVisibility: 'public';
  actionType: 'reported' | 'evidence_added' | 'status_update' | 'reassessment_requested' | 'citizen_feedback';
  note: string;
  photoPreview?: string;
  statusAfter?: string;
  createdAt?: any;
}

export type ComplaintStatus =
  | 'draft'
  | 'ready_for_portal'
  | 'redirected_to_portal'
  | 'evidence_uploaded'
  | 'reassessment_requested'
  | 'resolved_confirmed';

export interface ComplaintRecord {
  id: string;
  uid: string;
  trackingId: string;
  title: string;
  category: string;
  description: string;
  locationText?: string;
  district?: string;
  state?: string;
  jurisdictionAuthority: string;
  officialPortalUrl: string;
  submissionMode: 'citizen_draft' | 'external_portal_redirected';
  status: ComplaintStatus;
  beforePhoto?: string;
  afterPhoto?: string;
  citizenRating?: number;
  citizenFeedback?: string;
  reassessmentNote?: string;
  relatedReportId?: string;
  repeatCount: number;
  createdAt?: any;
  updatedAt?: any;
}

export interface ComplaintHistoryEntry {
  id: string;
  complaintId: string;
  uid: string;
  eventTitle: string;
  details: string;
  createdAt?: any;
}

export interface ActionPlanResult {
  problemSummary: string;
  issueCategory: string;
  severity: CivicSeverity;
  possibleDuplicateHint: string;
  recommendedJurisdiction: string;
  authorityLookup: {
    department: string;
    officerRole: string;
    escalationBody: string;
  };
  draftComplaint: {
    subject: string;
    body: string;
  };
  officialSubmissionPortal: {
    name: string;
    url: string;
    integrationType: 'EXTERNAL_PORTAL_REDIRECT';
  };
  evidenceChecklist: string[];
  actionSteps: {
    stepNumber: number;
    title: string;
    description: string;
    completed?: boolean;
  }[];
  requiresCitizenConfirmation: true;
  disclaimer: string;
}

export interface AppNotification {
  id: string;
  uid: string;
  title: string;
  body: string;
  category: 'scheme_update' | 'complaint_update' | 'civic_alert' | 'document_expiry';
  isRead: boolean;
  linkUrl?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface OfficialPortalIntegration {
  id: string;
  name: string;
  shortName: string;
  url: string;
  domain: string;
  purpose: string;
  integrationMode: 'VERIFIED_EXTERNAL_PORTAL' | 'OPEN_DATA_LINK' | 'AI_ASSISTED_BRIDGE';
  statusNote: string;
}
