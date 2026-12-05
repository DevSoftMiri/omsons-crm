export type AccessUser = { sub: string; roles?: string[] };

export const isAdmin = (user?: AccessUser | null) => Boolean(user?.roles?.some((role) => role.toLowerCase() === "admin"));

export const ownerScope = (user: AccessUser, requested?: string) =>
  isAdmin(user) ? requested || undefined : user.sub;

export const canAccessOwner = (user: AccessUser, ownerId?: string | null) =>
  isAdmin(user) || ownerId === user.sub;
