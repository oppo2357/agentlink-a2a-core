# agentlink-a2a-core

[![CI](https://github.com/oppo2357/agentlink-a2a-core/actions/workflows/ci.yml/badge.svg)](https://github.com/oppo2357/agentlink-a2a-core/actions/workflows/ci.yml)

Zero-dependency TypeScript core for **Agent-to-Agent (A2A v1.0)** signed AgentCards (**RFC 8785 JCS + Ed25519 JWS**) and task lifecycle state machines.

- **Interactive Browser Studio (Try Live):** [AgentLink A2A Interactive Studio](https://oppo2357.github.io/neon-forge-arcade/agentlink-a2a/?ref=github-agentlink-a2a-core)
- **Zero Runtime Dependencies:** Pure Node.js 20+ TypeScript (`node:crypto` only)
- **License:** MIT

## Quick Start (1 Command)
```bash
npm install
npm test
npm run demo
```

## What's Included in `agentlink-a2a-core` (Free MIT)
- `canonicalizeJcs` — Normative RFC 8785 JSON Canonicalization Scheme with prototype-pollution protection
- `signAgentCardEd25519` / `verifyAgentCardEd25519` — Real Node.js Ed25519 JWS signatures for `/.well-known/agent-card.json`
- `A2ATaskCoreEngine` — Monotonic revision-tracked task state engine enforcing terminal-state immutability

## Need the Full Production A2A v1.0 Server Kit? (`AgentLink A2A Pro` — $49 Indie / $129 Team)
- Full A2A v1.0 HTTP server with **live SSE streaming (`message/stream` & `tasks/resubscribe`)**
- **IPv4/IPv6 + DNS-rebinding SSRF guard** for push-notification webhooks
- Revision-safe concurrent cancellation & terminal-state fencing
- **16-vector adversarial A2A security eval harness** + SHA-256 audit ledger + `Dockerfile` + white-label Browser Studio

👉 **[Try the Live Studio & Buy AgentLink A2A Pro Instantly with Base USDC ($49)](https://oppo2357.github.io/neon-forge-arcade/agentlink-a2a/?ref=github-agentlink-a2a-core#pricing)**
