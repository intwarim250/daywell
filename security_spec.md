# Daywell Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every user document (`/users/{userId}`) and all nested subcollections (`habits`, `dailyEntries`, `activityLogs`) belong solely to `userId`. Only an authenticated user with `email_verified == true` and `request.auth.uid == userId` may read or write.
2. **Master Gate Sync**: Every subcollection document must match `ownerId == userId` and `ownerId == request.auth.uid`. `ownerId` and `createdAt` are immutable after creation.
3. **Server Timestamps**: All `createdAt` fields on create and `updatedAt` fields on create/update must equal `request.time`.
4. **Strict Keys & Anti-Shadow Fields**: Document creation enforces both `keys().hasAll(...)` and `keys().hasOnly(...)`. Updates wrap the entire block with `isValid[Entity](incoming())` and restrict changed fields via named action branches using `diff(existing()).affectedKeys().hasOnly(...)`.
5. **Bounded Types & Path Hardening**: Every single-doc path variable uses `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and `dailyEntries` document IDs must match `YYYY-MM-DD` and equal `data.dateKey`. All strings have `.size()` caps and numeric ranges are bounded. `completedHabitIds` is capped at 50 entries and type-checked.

## 2. The "Dirty Dozen" Attack Payloads
1. **Cross-User Profile Read**: User B attempts `GET /users/userA`.
2. **Unverified Email Write**: User A with `email_verified: false` attempts `CREATE /users/userA`.
3. **Shadow Field Injection**: User A adds `isAdmin: true` on `CREATE /users/userA`.
4. **Owner Spoofing**: User A attempts `CREATE /users/userA/habits/h1` with `ownerId: "userB"`.
5. **Immutable Owner Rewrite**: User A updates `habits/h1` changing `ownerId` to `"userB"`.
6. **Client Timestamp Forgery**: User A creates a `dailyEntries/2026-12-23` doc with `createdAt` set to a fake past date.
7. **ID Poisoning**: User A creates a habit with ID length 200 or special characters `habit$bad`.
8. **Date Key Mismatch**: User A writes `/users/userA/dailyEntries/2026-12-23` with `dateKey: "2026-01-01"`.
9. **Array Overflow**: User A writes `completedHabitIds` with 51 elements.
10. **String Overflow**: User A writes `notes` with 1,500 characters on a `DailyEntry`.
11. **Value Poisoning**: User A updates `waterMl` to `"two liters"` (string) or `-500` (negative).
12. **Blanket List Query**: User B executes `LIST /users/userA/activityLogs`.
