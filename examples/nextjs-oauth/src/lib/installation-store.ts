import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";
import type { Installation, InstallationStore } from "@slack/bolt";
import { Redis } from "@upstash/redis";

const ivLength = 12;
const tagLength = 16;

export function createInstallationStore(clientId: string) {
  const secret = process.env.TOKEN_ENCRYPTION_SECRET;
  if (!secret) throw new Error("Set TOKEN_ENCRYPTION_SECRET.");
  const key = scryptSync(secret, clientId, 32);
  const redis = Redis.fromEnv();

  // All users in a workspace share one bot, including after token rotation.
  function workspaceKey(teamId?: string, isEnterpriseInstall?: boolean) {
    if (!teamId || isEnterpriseInstall) {
      throw new Error("Only workspace installations are supported.");
    }
    return `slack:${clientId}:workspace:${teamId}`;
  }

  return {
    async storeInstallation(installation) {
      const { team, isEnterpriseInstall, bot, user } = installation;
      const id = workspaceKey(team?.id, isEnterpriseInstall);
      if (!bot?.token) throw new Error("Expected a bot installation.");

      // Keep the installer's ID, never their credentials. Bolt needs the v2
      // bot's refresh token and expiry when authorizing subsequent requests.
      const record = { ...installation, user: { id: user.id } };
      const iv = randomBytes(ivLength);
      const cipher = createCipheriv("aes-256-gcm", key, iv);
      cipher.setAAD(Buffer.from(id));
      const encrypted = Buffer.concat([
        cipher.update(JSON.stringify(record)),
        cipher.final(),
      ]);
      const value = Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
      await redis.set(id, value.toString("base64"));
    },

    async fetchInstallation({ teamId, isEnterpriseInstall }) {
      const id = workspaceKey(teamId, isEnterpriseInstall);
      const value = await redis.get<string>(id);
      if (!value) throw new Error("No installation for this workspace.");

      const data = Buffer.from(value, "base64");
      const iv = data.subarray(0, ivLength);
      const tag = data.subarray(ivLength, ivLength + tagLength);
      const decipher = createDecipheriv("aes-256-gcm", key, iv, {
        authTagLength: tagLength,
      });
      decipher.setAAD(Buffer.from(id));
      decipher.setAuthTag(tag);
      const decrypted = Buffer.concat([
        decipher.update(data.subarray(ivLength + tagLength)),
        decipher.final(),
      ]);
      return JSON.parse(decrypted.toString("utf8")) as Installation;
    },

    async deleteInstallation({ teamId, isEnterpriseInstall }) {
      await redis.del(workspaceKey(teamId, isEnterpriseInstall));
    },
  } satisfies InstallationStore;
}
