# @amp/auth

Authentication for the Autonomous Marketing Platform, built on **Auth.js v5 (NextAuth)**.

## Features

- **Email / password** credentials with bcrypt-hashed passwords
- **Google OAuth** with automatic user + organization provisioning
- **Organizations** — every user belongs to a tenant via `Membership`
- **Invitations** — token-based invite flow with role assignment
- **RBAC** — role-based permissions (`OWNER`, `ADMIN`, `MANAGER`, `MEMBER`, `VIEWER`) with per-membership overrides
- **Session management** — JWT sessions carrying `userId`, `role`, `organizationId`
- **Middleware** — route protection in `middleware.ts`
- **Role guards** — `effectivePermissions`, `assertPermission`, `canActAs`

## Usage

```ts
import { auth, authMiddleware, effectivePermissions } from "@amp/auth";

const session = await auth();
const perms = await getEffectivePermissions(session.user.id);
```

See `rbac.ts` for the full permission catalog.
