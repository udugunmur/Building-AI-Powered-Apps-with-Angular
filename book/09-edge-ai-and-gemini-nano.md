# Chapter 9: Edge AI & Local Gemini Nano with Angular

## Technical Requirements
- Modern Chromium browser supporting Chrome Built-in AI / Prompt API (`window.ai` or `window.model`)
- Fallback cloud routing via `@google/genai`

---

## 9.1 The Promise of On-Device AI

Running small language models directly on the client machine offers:
- **Zero Latency**: No network hops or queue delays.
- **Total Privacy**: Sensitive user data never leaves the device.
- **Zero API Costs**: Runs entirely on the user's local NPU/GPU/CPU.
- **Offline Capability**: Functions completely without internet access.

---

## 9.2 Hybrid Routing Strategy

An intelligent Angular service checks for local model availability:
1. If `window.ai` is available and the task is low-complexity (e.g. proofreading, keyword tagging, sentiment), route to **Gemini Nano**.
2. If complex reasoning, multimodal analysis, or tool execution is needed, route to **Cloud Gemini 2.5 Flash / Pro**.
