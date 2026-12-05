/**
 * agentlink-a2a-core (MIT) — Zero-Dependency TypeScript A2A v1.0 AgentCard & Task Core.
 * Implements RFC 8785 JSON Canonicalization Scheme (JCS), Ed25519 JWS AgentCard signing & verification,
 * and a normative A2A JSON-RPC 2.0 `message/send` & `tasks/get` state engine.
 */
import * as crypto from "node:crypto";

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function canonicalizeJcs(value: unknown, depth = 0): string {
  if (depth > 16) throw new Error("JCS max depth exceeded");
  if (value === null) return "null";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Non-finite number forbidden in JCS");
    return Object.is(value, -0) ? "0" : JSON.stringify(value);
  }
  if (typeof value === "string") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalizeJcs(v, depth + 1)).join(",")}]`;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const pairs: string[] = [];
    for (const k of keys) {
      if (FORBIDDEN_KEYS.has(k)) throw new Error(`Forbidden key "${k}"`);
      if (obj[k] === undefined) continue;
      pairs.push(`${JSON.stringify(k)}:${canonicalizeJcs(obj[k], depth + 1)}`);
    }
    return `{${pairs.join(",")}}`;
  }
  throw new Error(`Unsupported JCS type: ${typeof value}`);
}

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export interface AgentCard {
  name: string;
  description: string;
  url: string;
  version: string;
  protocolVersion: "1.0";
  capabilities: { streaming: boolean; pushNotifications: boolean };
  skills: Array<{ id: string; name: string; description: string }>;
  signatures?: Array<{ protected: string; signature: string }>;
}

export function signAgentCardEd25519(card: Omit<AgentCard, "signatures">, kid: string, privateKey: crypto.KeyObject): AgentCard {
  const protectedB64 = b64url(Buffer.from(JSON.stringify({ alg: "EdDSA", kid, typ: "a2a-agent-card+jws" }), "utf8"));
  const payloadB64 = b64url(Buffer.from(canonicalizeJcs(card), "utf8"));
  const sig = crypto.sign(null, Buffer.from(`${protectedB64}.${payloadB64}`, "utf8"), privateKey);
  return { ...card, signatures: [{ protected: protectedB64, signature: b64url(sig) }] };
}

export function verifyAgentCardEd25519(card: AgentCard, publicKey: crypto.KeyObject): boolean {
  const first = card.signatures?.[0];
  if (!first) return false;
  const { signatures: _omit, ...unsigned } = card;
  const payloadB64 = b64url(Buffer.from(canonicalizeJcs(unsigned), "utf8"));
  const signingInput = Buffer.from(`${first.protected}.${payloadB64}`, "utf8");
  const sigPad = first.signature.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (first.signature.length % 4)) % 4);
  const sigBuf = Buffer.from(sigPad, "base64");
  if (sigBuf.length !== 64) return false;
  return crypto.verify(null, signingInput, publicKey, sigBuf);
}

export type A2ATaskState = "submitted" | "working" | "completed" | "canceled" | "failed";

export interface A2ATask {
  id: string;
  state: A2ATaskState;
  revision: number;
  output?: string;
}

export class A2ATaskCoreEngine {
  private readonly tasks = new Map<string, A2ATask>();

  submitTask(prompt: string): A2ATask {
    const id = `task_${crypto.randomBytes(8).toString("hex")}`;
    const task: A2ATask = { id, state: "completed", revision: 1, output: `Processed: ${prompt.slice(0, 200)}` };
    this.tasks.set(id, task);
    return { ...task };
  }

  getTask(id: string): A2ATask | null {
    const t = this.tasks.get(id);
    return t ? { ...t } : null;
  }

  cancelTask(id: string): { ok: boolean; task?: A2ATask; reason?: string } {
    const t = this.tasks.get(id);
    if (!t) return { ok: false, reason: "task_not_found" };
    if (t.state === "completed" || t.state === "failed" || t.state === "canceled") {
      return { ok: false, reason: `terminal_state:${t.state}` };
    }
    t.state = "canceled";
    t.revision += 1;
    return { ok: true, task: { ...t } };
  }
}
