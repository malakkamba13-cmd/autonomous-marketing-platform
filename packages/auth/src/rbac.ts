import type { Role } from "@prisma/client";

/**
 * Role-based access control definitions.
 *
 * Each role maps to a set of permissions. `OWNER`/`ADMIN` are superusers.
 * `PermissionAssignment` rows in the database can grant/deny individual
 * permissions on top of these role defaults.
 */

export const ALL_PERMISSIONS = [
  "organization:read",
  "organization:update",
  "organization:delete",
  "organization:billing",
  "member:invite",
  "member:read",
  "member:update",
  "member:remove",
  "brand:read",
  "brand:create",
  "brand:update",
  "brand:scan",
  "brand:delete",
  "strategy:read",
  "strategy:create",
  "strategy:update",
  "strategy:delete",
  "content:read",
  "content:create",
  "content:update",
  "content:delete",
  "content:approve",
  "calendar:read",
  "calendar:manage",
  "media:read",
  "media:upload",
  "media:delete",
  "publish:read",
  "publish:manage",
  "analytics:read",
  "analytics:export",
  "connector:manage",
  "admin:impersonate",
  "admin:audit",
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

export const ROLE_PERMISSION_MAP: Record<Role, Permission[]> = {
  OWNER: [...ALL_PERMISSIONS],
  ADMIN: [
    "organization:read",
    "organization:update",
    "organization:billing",
    "member:invite",
    "member:read",
    "member:update",
    "member:remove",
    "brand:read",
    "brand:create",
    "brand:update",
    "brand:scan",
    "brand:delete",
    "strategy:read",
    "strategy:create",
    "strategy:update",
    "strategy:delete",
    "content:read",
    "content:create",
    "content:update",
    "content:delete",
    "content:approve",
    "calendar:read",
    "calendar:manage",
    "media:read",
    "media:upload",
    "media:delete",
    "publish:read",
    "publish:manage",
    "analytics:read",
    "analytics:export",
    "connector:manage",
  ],
  MANAGER: [
    "organization:read",
    "member:read",
    "brand:read",
    "brand:create",
    "brand:update",
    "brand:scan",
    "strategy:read",
    "strategy:create",
    "strategy:update",
    "content:read",
    "content:create",
    "content:update",
    "content:approve",
    "calendar:read",
    "calendar:manage",
    "media:read",
    "media:upload",
    "publish:read",
    "publish:manage",
    "analytics:read",
    "analytics:export",
    "connector:manage",
  ],
  MEMBER: [
    "organization:read",
    "brand:read",
    "brand:update",
    "strategy:read",
    "content:read",
    "content:create",
    "content:update",
    "calendar:read",
    "calendar:manage",
    "media:read",
    "media:upload",
    "publish:read",
    "analytics:read",
  ],
  VIEWER: [
    "organization:read",
    "brand:read",
    "strategy:read",
    "content:read",
    "calendar:read",
    "media:read",
    "publish:read",
    "analytics:read",
  ],
};

const ROLE_RANK: Record<Role, number> = {
  OWNER: 5,
  ADMIN: 4,
  MANAGER: 3,
  MEMBER: 2,
  VIEWER: 1,
};

export function permissionsForRole(role: Role): Set<Permission> {
  return new Set(ROLE_PERMISSION_MAP[role]);
}

/**
 * Computes the effective permission set for a membership, applying any
 * per-membership grants/denials on top of the role baseline.
 */
export function effectivePermissions(
  role: Role,
  assignments: { permission: string; granted: boolean }[],
): Set<Permission> {
  const base = permissionsForRole(role);
  for (const a of assignments) {
    if (a.granted) base.add(a.permission as Permission);
    else base.delete(a.permission as Permission);
  }
  return base;
}

export function roleRank(role: Role): number {
  return ROLE_RANK[role];
}

export function canActAs(actor: Role, target: Role): boolean {
  return ROLE_RANK[actor] >= ROLE_RANK[target];
}

/**
 * Type-safe permission guard. Throws if the required permission is absent.
 */
export function assertPermission(
  effective: Set<Permission>,
  required: Permission,
): void {
  if (!effective.has(required)) {
    throw new Error(`Missing permission: ${required}`);
  }
}
