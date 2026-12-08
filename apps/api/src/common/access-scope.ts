export type AccessUser = { sub: string; roles?: string[]; scopeIds?: string[] };

export const isAdmin = (user?: AccessUser | null) => Boolean(user?.roles?.some((role) => role.toLowerCase() === "admin"));

export const ownerScope = (user: AccessUser, requested?: string) =>
  isAdmin(user) ? requested || undefined : user.sub;

export const canAccessOwner = (user: AccessUser, ownerId?: string | null) =>
  isAdmin(user) || ownerId === user.sub || Boolean(ownerId && user.scopeIds?.includes(ownerId));

export const visibleOwnerIds = (user: AccessUser, requested?: string) =>
  isAdmin(user) ? (requested ? [requested] : undefined) : (requested ? [requested] : (user.scopeIds?.length ? user.scopeIds : [user.sub]));
