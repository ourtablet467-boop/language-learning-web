# VocaSprout Security Specification

## 1. Data Invariants
1. A private `users/{uid}` document belongs strictly to `request.auth.uid == uid` and cannot be read or written by any other user.
2. `publicProfiles/{uid}` contains zero PII (no email, phone, or address) and is only writable by its verified owner.
3. On any update to `users/{uid}` or `publicProfiles/{uid}`, `weeklyXP` and `totalXP` can increase by at most `+50 XP` per update, preventing DevTools score injection.
4. `lessonAttempts/{attemptId}` is strictly append-only (`create` allowed for verified owner; `update` and `delete` always denied).
5. `createdAt` and `updatedAt` must always match `request.time` (server timestamps).

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. **Cross-User Profile Read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Write**: User B attempts `update(/users/userA)` -> `PERMISSION_DENIED`.
3. **XP Injection Attack**: User A attempts `update(/users/userA, { totalXP: existing.totalXP + 5000 })` -> `PERMISSION_DENIED`.
4. **Weekly XP Injection**: User A attempts `update(/publicProfiles/userA, { weeklyXP: existing.weeklyXP + 200 })` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: User A adds `{ isAdmin: true }` to `users/userA` -> `PERMISSION_DENIED`.
6. **Negative Hearts Spoofing**: User A sets `{ hearts: 99 }` -> `PERMISSION_DENIED`.
7. **Unverified Email Write**: User with `email_verified: false` writes to `users/{uid}` -> `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: User sends `{ updatedAt: "2020-01-01T00:00:00Z" }` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Immutable Field Tamper**: User A changes `uid` or `createdAt` during `update` -> `PERMISSION_DENIED`.
10. **Audit Log Tampering**: User A attempts `update` or `delete` on `lessonAttempts/{id}` -> `PERMISSION_DENIED`.
11. **Oversized String / DoW Attack**: User A sends a 2KB `displayName` -> `PERMISSION_DENIED`.
12. **Path ID Poisoning**: Request targets an invalid document ID with `/` or >128 chars -> `PERMISSION_DENIED`.
