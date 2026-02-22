export const UserRole = {
  AGENT: "agent",
  MANAGER: "manager",
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
