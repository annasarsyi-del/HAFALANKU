# Security Specification — Hafalan Al-Qur'an 604

## 1. Data Invariants
1. **Strict Ownership**: Every document at `/users/{userId}/pages/{pageId}` can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Valid Mushaf Page IDs**: Document IDs `{pageId}` must strictly match integers `1` through `604` (`^([1-9]|[1-9][0-9]|[1-5][0-9]{2}|60[0-4])$`).
3. **Bounded Notes**: Personal notes (`notes`, `note`, `catatan`) must be strings of length `<= 1000` characters.
4. **Strict Key Allowlist**: No arbitrary shadow fields are permitted (`hasOnly`).
5. **Identity Integrity**: If `userId` is present in the payload, it must equal `request.auth.uid` and remain immutable across updates.
6. **Bookmarks Ownership & Bounds**: Every document at `/bookmarks/{bookmarkId}` must have deterministic ID `${request.auth.uid}_${pageNumber}`, contain strictly `['userId', 'pageNumber', 'createdAt']`, enforce `userId == request.auth.uid`, integer `pageNumber` in `1..604`, server timestamp `createdAt == request.time` on creation, and disallow updates (`update: if false`).
7. **Bounded Per-Ayah Progress Arrays**: `memorizedAyahs` and `fluentAyahs` on `/users/{userId}/pages/{pageId}` must be lists of at most 50 entries, where each entry is a `"surah:ayah"` string of length 3–16 characters.

## 2. "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /users/userA/pages/1` or `GET /bookmarks/userA_1` with `auth == null`.
2. **Cross-User Read**: `GET /users/userB/pages/1` or `GET /bookmarks/userB_1` authenticated as `userA`.
3. **Cross-User List**: `LIST /users/userB/pages` or `LIST /bookmarks` (without `where('userId', '==', 'userA')`) authenticated as `userA`.
4. **Unauthenticated Write**: `SET /users/userA/pages/1` or `SET /bookmarks/userA_1` with `auth == null`.
5. **Cross-User Write**: `SET /users/userB/pages/1` or `SET /bookmarks/userB_1` authenticated as `userA`.
6. **Unverified Email Write**: `SET /users/userA/pages/1` or `SET /bookmarks/userA_1` with `email_verified: false`.
7. **Invalid Page ID (0 or 605 or 1.5KB string)**: `SET /users/userA/pages/605`, `SET /users/userA/pages/0`, or `SET /bookmarks/userA_605`.
8. **Shadow Field Injection**: `SET /users/userA/pages/1` containing `{ isMemorized: true, isAdmin: true }`, or `SET /bookmarks/userA_1` containing `{ userId, pageNumber, createdAt, role: 'admin' }`.
9. **Oversized Notes (> 1000 chars)**: `SET /users/userA/pages/1` with `notes: "a".repeat(1001)`.
10. **Type Poisoning**: `SET /users/userA/pages/1` with `isMemorized: "yes"` instead of boolean, or `SET /bookmarks/userA_1` with `pageNumber: "1"`.
11. **Identity Spoofing**: `SET /users/userA/pages/1` or `SET /bookmarks/userA_1` with `userId: "userB"`.
12. **Out-of-Range Page Number / Client Timestamp Spoof**: `SET /users/userA/pages/1` with `pageNumber: 999`, or `SET /bookmarks/userA_1` with backdated `createdAt`.

