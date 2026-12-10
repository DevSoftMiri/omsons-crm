export type AccessUser = {
  sub: string;
  email?: string;
  roles?: string[];
  scopeIds?: string[];
};

export const isMasterAdmin = (user?: AccessUser | null) =>
  user?.email?.trim().toLowerCase() === "admin@omsons.com";

export const isAdmin = (user?: AccessUser | null) =>
  Boolean(user?.roles?.some((role) => role.toLowerCase() === "admin"));

export const ownerScope = (user: AccessUser, requested?: string) => user.sub;

export const canAccessOwner = (user: AccessUser, ownerId?: string | null) =>
  isMasterAdmin(user) ||
  ownerId === user.sub ||
  Boolean(ownerId && user.scopeIds?.includes(ownerId));

export const visibleOwnerIds = (user: AccessUser, requested?: string) =>
  requested
    ? [requested]
    : isMasterAdmin(user)
      ? [...new Set([user.sub, ...(user.scopeIds ?? [])])]
      : [user.sub, ...(user.scopeIds ?? []).filter((id) => id !== user.sub)];
