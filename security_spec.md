# GOVAI NEXUS Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Default-Deny Catch-All**: No document outside explicitly matched paths can be read or written.
2. **Email Verification Gate**: All authenticated writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **RBAC Privilege Isolation**: Citizens creating `/users/{uid}` MUST set `role == 'citizen'` and CANNOT mutate `role`. Only the bootstrapped admin (`kishukishorsv123@gmail.com` with `email_verified == true`) or entries in `/admins/{uid}` hold `isAdmin()`.
4. **PII Split Isolation**: Sensitive user profile fields (`email`, `annualIncome`, `category`, `declaredDocuments`, `savedSchemeIds`) live strictly inside `/users/{uid}/private/profile`, readable/writable ONLY by `isOwner(uid)` or `isAdmin()` with Master Gate verification against `/users/{uid}`.
5. **Truthfulness / Anti-Spoofing on CivicPulse**: Citizens may ONLY create `civicReports` with `sourceType == 'citizen_unverified'` and `status == 'reported'`. Only admins may mark reports `sourceType == 'verified'` or `'ai_prediction'` or close them as `'closed_verified'`.
6. **Master Gate & Immutability on Subcollections**: Every subcollection write (`/civicReports/{id}/timeline`, `/complaints/{id}/history`, `/aiConversations/{id}/messages`) verifies parent existence via `get()` and enforces immutable `uid`, parent ID, and `createdAt == request.time`.
7. **Terminal State Locking**: Once a complaint reaches `'resolved_confirmed'` or a civic report reaches `'closed_verified'`, citizens cannot reopen or overwrite it (only admins may intervene).
8. **Query Enforcer & Denial-of-Wallet Protection**: Every `allow list` validates `resource.data` directly without `get()` lookups; all strings and bounded arrays enforce strict `.size()` limits; all path IDs match `^[a-zA-Z0-9_\-]+$` up to 128 chars.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Role Escalation on Registration**: User creates `/users/{uid}` with `role: "admin"`. -> Denied by `incoming().role == 'citizen'`.
2. **Spoofed Email Admin Claim**: User with unverified token (`email_verified: false`) claims `kishukishorsv123@gmail.com`. -> Denied by `request.auth.token.email_verified == true`.
3. **PII Cross-Tenant Read**: User B attempts `get` on `/users/{userA}/private/profile`. -> Denied by `isOwner(uid) || isAdmin()`.
4. **Ghost Field Injection (Shadow Update)**: Owner updates `/complaints/{id}` adding `{ "officiallyVerifiedByGovt": true }`. -> Denied by `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
5. **Fake Verified Report**: Citizen creates `/civicReports/{id}` with `sourceType: "verified"`. -> Denied by `!isAdmin() => incoming().sourceType == 'citizen_unverified'`.
6. **Client Timestamp Forgery**: Citizen creates `/complaints/{id}` with `createdAt: "2020-01-01T00:00:00Z"` instead of server timestamp. -> Denied by `incoming().createdAt == request.time`.
7. **Immutable Owner Tampering**: User updates `/complaints/{id}` changing `uid` to another user. -> Denied by `incoming().uid == existing().uid`.
8. **ID Poisoning**: User writes `/civicReports/invalid$id!with*spaces` or a 500-char ID. -> Denied by `isValidId(reportId)`.
9. **Terminal State Bypass**: Citizen modifies a `resolved_confirmed` complaint back to `draft`. -> Denied by `existing().status != 'resolved_confirmed' || isAdmin()`.
10. **Orphaned Subcollection Write**: User creates `/complaints/nonexistent_parent/history/evt1`. -> Denied by Master Gate `get()` on parent complaint.
11. **Unbounded Array / Denial-of-Wallet Payload**: User writes `savedSchemeIds` with 60 items or `description` with 50,000 characters. -> Denied by `.size()` guards.
12. **Blanket List Query Scraping**: User attempts un-scoped `list` query on `/complaints` without `where('uid', '==', auth.uid)`. -> Denied by `allow list: if isSignedIn() && (resource.data.uid == request.auth.uid || isAdmin())`.
