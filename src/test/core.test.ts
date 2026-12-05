import * as assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { test } from "node:test";
import { A2ATaskCoreEngine, canonicalizeJcs, signAgentCardEd25519, verifyAgentCardEd25519 } from "../index.js";

test("agentlink-a2a-core signs & verifies JCS+Ed25519 AgentCards and enforces terminal task states", () => {
  assert.equal(canonicalizeJcs({ b: 1, a: 2 }), '{"a":2,"b":1}');
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const card = signAgentCardEd25519(
    {
      name: "Test Agent",
      description: "A2A core",
      url: "https://agent.example.com",
      version: "1.0.0",
      protocolVersion: "1.0",
      capabilities: { streaming: true, pushNotifications: false },
      skills: [{ id: "s1", name: "S1", description: "Test" }],
    },
    "k1",
    privateKey
  );
  assert.equal(verifyAgentCardEd25519(card, publicKey), true);
  assert.equal(verifyAgentCardEd25519({ ...card, name: "Tampered" }, publicKey), false);

  const engine = new A2ATaskCoreEngine();
  const t = engine.submitTask("hello");
  assert.equal(engine.getTask(t.id)?.state, "completed");
  assert.equal(engine.cancelTask(t.id).ok, false);
});
