# 🚀 Building AI-Powered Apps with Angular

> **Hands-on guide to creating agentic Angular apps with Google AI and Gemini models**

[![Angular](https://img.shields.io/badge/Angular-19+-DD0031.svg?style=flat&logo=angular&logoColor=white)](https://angular.dev/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-2.5%20Pro%20%7C%20Flash-4285F4.svg?style=flat&logo=google&logoColor=white)](https://aistudio.google.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6+-3178C6.svg?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Welcome to the official repository for **Building AI-Powered Apps with Angular**. This guide provides practical patterns, architectural blueprints, and production-ready code examples to build next-generation, reactive, agentic web applications using **Angular 19+ (Signals, Zoneless, Resource API)** and **Google AI / Gemini models** (`@google/genai` / `@google/generative-ai`).

---

## 🌟 Key Highlights & Architectural Features

- **Fine-Grained Reactivity with Angular Signals**: Stream tokens from Gemini models with zero UI jank and instant sub-second reactivity.
- **Strict Structured Outputs & JSON Schemas**: Constrain LLM token decoding to auto-populate typed Angular Reactive Forms without hallucinations.
- **Client-Side Function Calling & Autonomous Tools**: Implement agentic execution loops that inspect telemetry, calculate costs, and manipulate Angular application state dynamically.
- **In-Browser Semantic RAG**: Chunk documents, compute vector embeddings with `text-embedding-004`, and perform cosine similarity search client-side.
- **Multi-Agent Orchestration**: Coordinate Planner, Researcher, Coder, and Critic agents with interactive Human-in-the-Loop (HITL) approval gates.
- **Edge AI with Local Gemini Nano**: Integrate Chrome Built-in AI (`window.ai` / Prompt API) for privacy-preserving, zero-latency on-device processing with hybrid cloud failover.
- **Production Capstone Projects**:
  - 🏢 **SmartDesk**: Enterprise support ticketing triage, automated policy grounding, and tool execution.
  - 🎨 **OmniStudio**: Multimodal content creation suite with multi-agent pipelines and live preview.

---

## 📂 Repository Structure

```
.
├── book/                                  # Comprehensive guides and chapter breakdowns
│   ├── 01-ai-paradigm-shift-in-modern-angular.md
│   ├── 02-connecting-angular-to-gemini-streaming.md
│   ├── 03-multimodal-interactions-with-angular.md
│   ├── 04-structured-output-and-schema-enforcement.md
│   ├── 05-function-calling-and-tool-use.md
│   ├── 06-memory-context-and-conversation-management.md
│   ├── 07-rag-in-angular.md
│   ├── 08-multi-agent-orchestration.md
│   ├── 09-edge-ai-and-gemini-nano.md
│   ├── 10-security-guardrails-and-production.md
│   ├── 11-capstone-smartdesk-agent.md
│   └── 12-capstone-omnistudio-content-suite.md
├── apps/
│   └── ai-angular-showcase/               # Full Angular 19+ interactive showcase application
│       ├── src/
│       │   ├── app/
│       │   │   ├── core/                  # Gemini service, Tool Registry, RAG, Orchestrator
│       │   │   ├── features/              # Interactive modules for each chapter
│       │   │   └── shared/                # Layout, API Key configuration modal
│       │   └── environments/
│       ├── package.json
│       └── angular.json
├── table_content.md                       # Full Curriculum & Table of Contents
├── package.json                           # Root scripts
└── LICENSE                                # MIT License
```

---

## ⚡ Quickstart & Running the Showcase App

### Prerequisites
- Node.js 20 LTS or 22+
- (Optional) A [Google AI Studio API Key](https://aistudio.google.com/)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/Building-AI-Powered-Apps-with-Angular.git
cd Building-AI-Powered-Apps-with-Angular

# Install showcase dependencies
npm --prefix apps/ai-angular-showcase install
```

### 2. Launch Development Server
```bash
npm start
```
Navigate to `http://localhost:4200/` in your browser.

> 💡 **Demo Mode Included:** The application features built-in mock responses and simulated streaming so you can test all agentic workflows immediately out-of-the-box, even before entering an API key!

---

## 📖 Curriculum Overview

| Part | Chapter | Topic | Hands-On Showcase |
|---|---|---|---|
| **I. Foundations** | [Ch 1](book/01-ai-paradigm-shift-in-modern-angular.md) | The AI Paradigm Shift in Modern Angular | Setup, modern Angular architecture, API config |
| | [Ch 2](book/02-connecting-angular-to-gemini-streaming.md) | Connecting Angular to Gemini & Streaming | Real-time streaming chat with Signals |
| | [Ch 3](book/03-multimodal-interactions-with-angular.md) | Multimodal Vision & Audio Processing | Document analyzer, visual inspection assistant |
| **II. Agentic Patterns** | [Ch 4](book/04-structured-output-and-schema-enforcement.md) | Structured Outputs & Schema Enforcement | Type-safe form extraction & validation |
| | [Ch 5](book/05-function-calling-and-tool-use.md) | Function Calling & Tool Use | Autonomous Dashboard Agent with interactive tools |
| | [Ch 6](book/06-memory-context-and-conversation-management.md) | Memory, Context & State Management | Long-term memory store, token management |
| **III. Advanced AI** | [Ch 7](book/07-rag-in-angular.md) | Client-Side & Hybrid RAG in Angular | Semantic search, vector embeddings & doc grounding |
| | [Ch 8](book/08-multi-agent-orchestration.md) | Multi-Agent Orchestration & Workflows | Planner-Executor-Critic agent team with HITL |
| | [Ch 9](book/09-edge-ai-and-gemini-nano.md) | Edge AI with Gemini Nano & Chrome Built-in AI | Local on-device NLP vs Cloud Gemini routing |
| **IV. Production & Capstones**| [Ch 10](book/10-security-guardrails-and-production.md) | Security, Guardrails & SSR Proxying | Prompt injection defense, Firebase AI Logic |
| | [Ch 11](book/11-capstone-smartdesk-agent.md) | Capstone 1: SmartDesk Agent | Autonomous enterprise ticketing & actions desk |
| | [Ch 12](book/12-capstone-omnistudio-content-suite.md) | Capstone 2: OmniStudio | Multimodal AI Content Creation & Publishing Suite |

---

## 🛡️ License

This project is open-source and licensed under the [MIT License](LICENSE).
