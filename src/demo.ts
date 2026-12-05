import * as crypto from "node:crypto";
import { A2ATaskCoreEngine, signAgentCardEd25519, verifyAgentCardEd25519 } from "./index.js";

const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
const signedCard = signAgentCardEd25519(
  {
    name: "AgentLink Core Demo Agent",
    description: "Zero-dependency A2A v1.0 reference agent",
    url: "https://agent.example.com/a2a",
    version: "1.0.0",
    protocolVersion: "1.0",
    capabilities: { streaming: false, pushNotifications: false },
    skills: [{ id: "summarize", name: "Summarize", description: "Summarizes structured requests" }],
  },
  "a2a-ed25519-01",
  privateKey
);

console.log("1. Signed AgentCard JWS valid:", verifyAgentCardEd25519(signedCard, publicKey));
console.log("2. Tampered AgentCard rejected:", !verifyAgentCardEd25519({ ...signedCard, url: "https://evil.example/a2a" }, publicKey));

const engine = new A2ATaskCoreEngine();
const task = engine.submitTask("Verify A2A task lifecycle");
console.log("3. Submitted Task:", task);
console.log("4. Cancel terminal task rejected:", engine.cancelTask(task.id));
