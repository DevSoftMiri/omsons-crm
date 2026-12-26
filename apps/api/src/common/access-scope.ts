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

/**
 * Whether a company is visible to this person. It mirrors the list endpoint's
 * rule exactly — owned by someone in their scope, or created by someone in it —
 * so a record that appears in a list can always be opened. Checking the creator
 * against `sub` alone would hide a subordinate's account from their manager the
 * moment its owner was cleared or reassigned.
 */
export const canViewCompany = (
  user: AccessUser,
  company: { ownerId?: string | null; createdById?: string | null },
) =>
  canAccessOwner(user, company.ownerId) ||
  Boolean(company.createdById && visibleOwnerIds(user).includes(company.createdById));
