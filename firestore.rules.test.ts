/**
 * GOVAI NEXUS Security Rules Adversarial Test Suite ("Dirty Dozen" Payloads)
 * Verifies Identity, Integrity, RBAC, PII Split Isolation, and Terminal State Locking.
 * Can be executed against Firebase Emulator Suite using @firebase/rules-unit-testing.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  reason: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Role Escalation on Registration',
    collection: 'users/citizen_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { uid: 'citizen_1', displayName: 'Attacker', role: 'admin' },
    reason: 'Non-admin cannot create /users/{uid} with role == admin',
  },
  {
    id: 2,
    name: 'Spoofed Unverified Admin Email',
    collection: 'admins/spoof_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'spoof_1', email: 'kishukishorsv123@gmail.com', email_verified: false },
    payload: { uid: 'spoof_1', email: 'kishukishorsv123@gmail.com', grantedBy: 'self' },
    reason: 'Admin gate mandates email_verified == true',
  },
  {
    id: 3,
    name: 'PII Cross-Tenant Read',
    collection: 'users/citizen_a/private/profile',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_b', email: 'b@example.com', email_verified: true },
    reason: 'Private PII profile is restricted strictly to isOwner(uid) or isAdmin()',
  },
  {
    id: 4,
    name: 'Shadow Update Ghost Field Injection',
    collection: 'complaints/comp_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { status: 'evidence_uploaded', officiallyVerifiedByGovt: true },
    reason: 'Validation blueprint keys().hasOnly() + affectedKeys().hasOnly() rejects unknown keys',
  },
  {
    id: 5,
    name: 'Fake Verified CivicPulse Report',
    collection: 'civicReports/rep_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { sourceType: 'verified', status: 'reported' },
    reason: 'Citizens are restricted to sourceType == citizen_unverified on create',
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    collection: 'complaints/comp_time',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    reason: 'createdAt and updatedAt must equal server request.time',
  },
  {
    id: 7,
    name: 'Immutable Owner Tampering',
    collection: 'complaints/comp_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { uid: 'citizen_2' },
    reason: 'incoming().uid == existing().uid enforced on all updates',
  },
  {
    id: 8,
    name: 'Path ID Poisoning',
    collection: 'civicReports/bad$id*injection',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    reason: 'isValidId() enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars',
  },
  {
    id: 9,
    name: 'Terminal State Bypass',
    collection: 'complaints/comp_resolved',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { status: 'draft' },
    reason: 'resolved_confirmed complaints are terminally locked for non-admins',
  },
  {
    id: 10,
    name: 'Orphaned Subcollection Write',
    collection: 'complaints/nonexistent_parent/history/evt_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { complaintId: 'nonexistent_parent', uid: 'citizen_1' },
    reason: 'Master Gate get() checks parent existence and ownership',
  },
  {
    id: 11,
    name: 'Unbounded Array Resource Exhaustion',
    collection: 'users/citizen_1/private/profile',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_1', email: 'c1@example.com', email_verified: true },
    payload: { savedSchemeIds: Array.from({ length: 65 }, (_, i) => `scheme_${i}`) },
    reason: 'savedSchemeIds strictly capped at size() <= 50',
  },
  {
    id: 12,
    name: 'Blanket List Query Scraping',
    collection: 'complaints',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    auth: { uid: 'citizen_2', email: 'c2@example.com', email_verified: true },
    reason: 'allow list requires resource.data.uid == request.auth.uid (or isAdmin())',
  },
];
