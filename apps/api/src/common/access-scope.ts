export type AccessUser = {
  sub: string;
  email?: string;
  roles?: string[];
  scopeIds?: string[];
};

/**
 * The seeded account. It is still recognised on its own so a fresh install
 * works before any role rows exist, but it is no longer the only full admin:
 * every account holding the Admin role has the same reach.
 */
export const MASTER_ADMIN_EMAIL = "admin@omsons.com";

export const isAdmin = (user?: AccessUser | null) =>
  Boolean(user?.roles?.some((role) => role.trim().toLowerCase() === "admin"));

/**
 * Whether this person holds admin standing, by role or as the seeded account.
 * It no longer means "sees everything": an admin's reach is their scope, which
 * holds every non-admin and deliberately excludes the other admins.
 */
export const isMasterAdmin = (user?: AccessUser | null) =>
  user?.email?.trim().toLowerCase() === MASTER_ADMIN_EMAIL || isAdmin(user);

export const ownerScope = (user: AccessUser, requested?: string) => user.sub;

/**
 * True for a directory row, not for the signed-in caller: used when building a
 * scope so one admin's records stay out of another admin's reach.
 */
export const isAdminDirectoryUser = (user: {
  email?: string | null;
  designation?: string | null;
  roles?: Array<{ role: { name: string } }> | string[];
}) => {
  const names = Array.isArray(user.roles)
    ? user.roles.map((entry) =>
        typeof entry === "string" ? entry : entry.role.name,
      )
    : [];
  return (
    names.some((name) => name.trim().toLowerCase() === "admin") ||
    user.designation?.trim().toLowerCase() === "admin" ||
    user.email?.trim().toLowerCase() === MASTER_ADMIN_EMAIL
  );
};

/**
 * Everyone whose records this person may see: themselves plus everyone below
 * them in the reporting tree. An admin's scope is built to hold every
 * non-admin, so admins reach the whole organisation without reaching each
 * other. There is no blanket bypass: the scope is the single source of truth.
 */
export const visibleOwnerIds = (user: AccessUser, requested?: string) => {
  const allowed = [...new Set([user.sub, ...(user.scopeIds ?? [])])];
  // A caller may narrow to one owner, never widen to one outside their scope.
  return requested ? (allowed.includes(requested) ? [requested] : []) : allowed;
};

export const canAccessOwner = (user: AccessUser, ownerId?: string | null) =>
  ownerId === user.sub ||
  Boolean(ownerId && visibleOwnerIds(user).includes(ownerId)) ||
  // A record nobody owns would otherwise be reachable by no one; admins keep it.
  (isAdmin(user) && !ownerId);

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
