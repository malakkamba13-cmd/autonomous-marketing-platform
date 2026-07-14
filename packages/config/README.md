# @amp/config

Centralized configuration for the Autonomous Marketing Platform.

- `env.ts` — Zod-validated environment variables (`getEnv()`)
- `logger.ts` — structured, level-filtered logger (`logger`)

```ts
import { getEnv, logger } from "@amp/config";

const env = getEnv();
logger.info("booting", { organizationId: env.PORT });
```
