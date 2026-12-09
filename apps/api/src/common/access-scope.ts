export type AccessUser = { sub: string; roles?: string[]; scopeIds?: string[] };

export const isAdmin = (user?: AccessUser | null) =>
  Boolean(user?.roles?.some((role) => role.toLowerCase() === "admin"));

export const ownerScope = (user: AccessUser, requested?: string) => user.sub;

export const canAccessOwner = (user: AccessUser, ownerId?: string | null) =>
  ownerId === user.sub || Boolean(ownerId && user.scopeIds?.includes(ownerId));

export const visibleOwnerIds = (user: AccessUser, requested?: string) =>
  requested
    ? [requested]
    : [user.sub, ...(user.scopeIds ?? []).filter((id) => id !== user.sub)];
