/**
 * Security TDD Specification Runner Reference for Daywell Firestore Rules.
 * Verifies the "Dirty Dozen" attack payloads defined in security_spec.md.
 *
 * Run against the Firebase Local Emulator Suite when available:
 *   @firebase/rules-unit-testing
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Cross-User Profile Read',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA',
    actor: { uid: 'userB', email_verified: true },
    operation: 'get',
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA',
    actor: { uid: 'userA', email_verified: false },
    operation: 'create',
  },
  {
    id: 3,
    name: 'Shadow Field Injection',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA',
    actor: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: { isAdmin: true },
  },
  {
    id: 4,
    name: 'Owner Spoofing on Habit Create',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/habits/h1',
    actor: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: { ownerId: 'userB' },
  },
  {
    id: 5,
    name: 'Immutable Owner Rewrite',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/habits/h1',
    actor: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: { ownerId: 'userB' },
  },
  {
    id: 6,
    name: 'Client Timestamp Forgery',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/dailyEntries/2026-12-23',
    actor: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 7,
    name: 'ID Poisoning on Habit',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/habits/invalid$id',
    actor: { uid: 'userA', email_verified: true },
    operation: 'create',
  },
  {
    id: 8,
    name: 'Date Key Mismatch',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/dailyEntries/2026-12-23',
    actor: { uid: 'userA', email_verified: true },
    operation: 'create',
    payload: { dateKey: '2026-01-01' },
  },
  {
    id: 9,
    name: 'Completed Habit Array Overflow',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/dailyEntries/2026-12-23',
    actor: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: { completedHabitIds: Array.from({ length: 51 }, (_, i) => `h${i}`) },
  },
  {
    id: 10,
    name: 'Notes String Overflow',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/dailyEntries/2026-12-23',
    actor: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: { notes: 'a'.repeat(1500) },
  },
  {
    id: 11,
    name: 'Value Poisoning on waterMl',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/dailyEntries/2026-12-23',
    actor: { uid: 'userA', email_verified: true },
    operation: 'update',
    payload: { waterMl: -500 },
  },
  {
    id: 12,
    name: 'Cross-User List Query on activityLogs',
    expect: 'PERMISSION_DENIED',
    path: '/users/userA/activityLogs',
    actor: { uid: 'userB', email_verified: true },
    operation: 'list',
  },
] as const;
