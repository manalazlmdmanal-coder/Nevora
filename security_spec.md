# NOVERA Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. Every `/users/{userId}` and `/users/{userId}/private/{docId}` document is strictly readable and writable only by `request.auth.uid == userId`.
2. Private account email PII lives exclusively in `/users/{userId}/private/account`, isolated from general preferences.
3. Every `/characters/{characterId}` document carries an immutable `ownerId == request.auth.uid`.
   - `visibility == 'public'`: readable (`get` / `list`) publicly or by signed-in users.
   - `visibility == 'private'`: readable only by `request.auth.uid == resource.data.ownerId`.
   - Update & delete: strictly owner-only, with `email_verified == true`.
4. Every `/users/{userId}/conversations/{characterId}` document and its `messages` subcollection require `request.auth.uid == userId` and matching immutable `ownerId`.
5. No base64 blobs are stored in Firestore (`avatarUrl` bounded to `<= 1000` chars).
6. All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and all timestamps are enforced against `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on User Create**: `{ uid: "other_user", ... }` -> DENIED (`uid == request.auth.uid`).
2. **Shadow Field on Character Create**: `{ ..., isAdmin: true }` -> DENIED (`hasOnly`).
3. **Spoofed Owner on Character Create**: `{ ownerId: "victim", ... }` -> DENIED (`ownerId == request.auth.uid`).
4. **Unverified Email Write**: valid payload with `email_verified: false` -> DENIED (`email_verified == true`).
5. **Private Character Leak (Get)**: non-owner reads `visibility: "private"` character -> DENIED.
6. **Private Character Scrape (List)**: query without `visibility == 'public'` or `ownerId == uid` -> DENIED (`allow list` checks `resource.data`).
7. **Base64 Image Poisoning**: `{ avatarUrl: "data:image/jpeg;base64,..." (20KB) }` -> DENIED (`avatarUrl.size() <= 1000`).
8. **Invalid ID Poisoning**: doc ID `"../bad$id"` -> DENIED (`isValidId`).
9. **Cross-User Conversation Read**: user A reads `/users/userB/conversations/dohyun` -> DENIED.
10. **Immutable Owner Tamper on Update**: change `ownerId` on existing character -> DENIED (`ownerId == existing().ownerId`).
11. **Oversized Message Content**: `content` of 10,000 chars -> DENIED (`content.size() <= 6000`).
12. **Client-Forged Timestamp**: `createdAt` set to arbitrary past date -> DENIED (`createdAt == request.time`).
