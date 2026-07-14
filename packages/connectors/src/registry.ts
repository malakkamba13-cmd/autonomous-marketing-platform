import type { Platform } from "@prisma/client";
import { BaseConnector, type Connector, type PublishPayload, type PublishResult } from "./base";

/**
 * Connector registry. Real integrations are registered here. Each connector
 * resolves credentials from the `Connector` table at publish time. This
 * module ships with a safe no-op connector so the platform compiles and runs
 * before third-party SDKs are wired in.
 */

class NoopConnector extends BaseConnector {
  readonly platform: Platform = "WEBSITE";
  async publish(payload: PublishPayload): Promise<PublishResult> {
    return { externalId: `noop-${Date.now()}`, url: undefined };
  }
}

const registry = new Map<Platform, Connector>();
registry.set("WEBSITE", new NoopConnector());

export function registerConnector(connector: Connector): void {
  registry.set(connector.platform, connector);
}

export function getConnector(platform: Platform): Connector | undefined {
  return registry.get(platform);
}

export function availableConnectors(): Platform[] {
  return [...registry.keys()];
}
