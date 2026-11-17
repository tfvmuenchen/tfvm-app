export type MemberVerification =
  | { found: false }
  | { found: true; member: string; verification: string }
