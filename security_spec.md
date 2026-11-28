# Firestore Security Specification (Phase 0)

## Data Invariants
1. **Strict PII Ownership**: `/users/{userId}` and `/users/{userId}/settings/{settingId}` contain PII (email, phone, location, resume). Only the authenticated, email-verified user whose `request.auth.uid == userId` may read or write them.
2. **Cover Letter Ownership**: Every document in `/coverLetters/{letterId}` MUST have `userId == request.auth.uid` on create, and `userId` and `createdAt` are strictly immutable on update.
3. **Server Timestamp Integrity**: `createdAt` on create and `updatedAt` on create/update MUST equal `request.time`.
4. **Volumetric & Schema Bounds**: Every string field enforces strict `.size()` caps matching `firebase-blueprint.json`, arrays (`matchedKeywords`, `missingKeywords`, `versions`) enforce strict `.size()` caps and element type checks, and document IDs match `^[a-zA-Z0-9_\-]+$` up to 128 chars.
5. **No Blanket List**: `allow list` on `/coverLetters` enforces `resource.data.userId == request.auth.uid`. `/users` has no collection-wide `list` access.

## The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /coverLetters/letter-1` with `auth = null`.
2. **Cross-User PII Read**: User B (`uid-b`) reads `/users/uid-a`.
3. **Unverified Email Write**: User A with `email_verified: false` attempts `CREATE /coverLetters/letter-1`.
4. **Identity Spoofing on Create**: User A creates `/coverLetters/letter-1` with `userId: "uid-b"`.
5. **Shadow Ghost Field Injection**: User A creates `/coverLetters/letter-1` with extra `isAdmin: true`.
6. **Immutable Field Tampering**: User A updates `/coverLetters/letter-1` attempting to change `userId` or `createdAt`.
7. **Client Timestamp Forgery**: User A creates `/coverLetters/letter-1` with `createdAt` set to a forged past timestamp instead of `request.time`.
8. **ID Poisoning**: User A writes `/coverLetters/<200-char-invalid-chars-id>` failing `isValidId()`.
9. **Value Poisoning / Type Mismatch**: User A updates `writingTone` to `"HackedTone"` or `matchScore` to `"100"`.
10. **Array Overflow (Denial of Wallet)**: User A writes `matchedKeywords` with 50 items (> 30 max) or non-string first item.
11. **Oversized String Exhaustion**: User A writes `generatedContent` with length > 15000 chars.
12. **Unauthorized Collection Scrape**: User B executes `LIST /coverLetters` without matching `resource.data.userId == request.auth.uid`, or executes `LIST /users`.
