# Chapter 10: Security, Guardrails & Production Deployment

## Technical Requirements
- Angular SSR (Server-Side Rendering) or Cloud Functions / Firebase AI Logic
- Content Security Policy (CSP) & CORS configuration

---

## 10.1 Protecting API Keys in Production

Never ship raw API keys in client-side production JavaScript bundles. Production strategies include:
1. **Angular SSR / Node.js API Proxy**: The Angular server makes authenticated Gemini calls server-side.
2. **Firebase AI Logic**: Secure client SDK with Firebase App Check and granular security rules.
3. **Google Cloud Vertex AI**: IAM-authenticated service accounts.

---

## 10.2 Defense Against Prompt Injections & Jailbreaks
- Strict schema enforcement for model inputs and outputs.
- Pre-execution input sanitization and heuristic prompt guards.
- Rate limiting per IP and user authentication tokens.
