# Table of Contents / Tabla de Contenidos

## Building AI-Powered Apps with Angular: Hands-on guide to creating agentic Angular apps with Google AI and Gemini models

---

### Part I: Foundations of AI-Driven Angular Development

#### [Chapter 1: The AI Paradigm Shift in Modern Angular](book/01-ai-paradigm-shift-in-modern-angular.md)
- Modern Angular Evolution: Signals, Zoneless Change Detection, Resource APIs, and Vite Build Engine
- Understanding Generative AI & Google Gemini Models (Gemini 2.5 Pro, 2.5 Flash, 2.0 Flash, Gemini Nano)
- Authentication, API Keys & Environment Configuration Strategies
- Initializing the Project & Installing the Google Gen AI SDK (`@google/genai` & `@google/generative-ai`)
- Architecture of an AI-First Angular Application
- Hands-on Exercise: First Prompt Execution via Angular Service
- Summary & Self-Assessment

#### [Chapter 2: Connecting Angular to Gemini: Core Integrations & Streaming](book/02-connecting-angular-to-gemini-streaming.md)
- Building the Core `GeminiService` with Angular Dependency Injection (`inject()`)
- Real-Time Streaming AI Responses with `generateContentStream` & RxJS / Signal Adapters
- Reactive UI State Management with Angular Signals (`signal`, `computed`, `effect`)
- Implementing Smooth Typing Effects and Markdown Rendering
- Error Handling, Rate Limiting, and Retry Mechanisms
- Hands-on Exercise: Building a Streaming Conversational Chatbot Component
- Summary & Self-Assessment

#### [Chapter 3: Multimodal Interactions with Angular](book/03-multimodal-interactions-with-angular.md)
- Foundations of Gemini Multimodal Processing (Images, Video, Audio, PDFs)
- Creating Angular Media Upload Pipelines (Drag-and-Drop, WebCam Capture, Audio Recording)
- Binary Data Conversion to Base64 Inline Parts for Gemini
- Visual Inspection & Image Analysis Assistant
- Audio Transcription and Voice Query Processing
- Hands-on Exercise: Building an Intelligent Multimodal Inspector
- Summary & Self-Assessment

---

### Part II: Agentic Architectures & Advanced Capabilities

#### [Chapter 4: Structured Output & Schema Enforcement with Zod and TypeScript](book/04-structured-output-and-schema-enforcement.md)
- Eliminating Hallucinations: JSON Mode and Gemini `responseSchema`
- Defining Strict Schemas with Zod and TypeScript Interfaces
- Type-Safe Angular Reactive Form Auto-Filling & Data Extraction
- Generating Dynamic UI Components and Tables from Structured LLM Data
- Validating and Sanitizing AI Outputs in the Angular Pipeline
- Hands-on Exercise: Intelligent Invoice & Resume Data Parser
- Summary & Self-Assessment

#### [Chapter 5: Function Calling & Tool Use: Building Autonomous Agents](book/05-function-calling-and-tool-use.md)
- Agentic Design Patterns: Moving from Chatbots to Autonomous Decision Makers
- Declaring Client-Side Function Declarations for Gemini
- The Agent Execution Loop: Model Call -> Tool Execution in Angular Service -> Final Model Synthesis
- Registering Dynamic Tools: Weather, Database Queries, Calculation, UI Navigation
- Hands-on Exercise: Building an Interactive Autonomous Dashboard Agent
- Summary & Self-Assessment

#### [Chapter 6: Memory, Context & Conversation Management](book/06-memory-context-and-conversation-management.md)
- Managing Conversation History and Multi-Turn Chats
- Short-Term Memory vs Long-Term Persistent Storage (IndexedDB, LocalStorage, Firestore)
- Context Window Optimization: Conversation Summarization & Sliding Window Pruning
- Session Management with Angular Signal Stores
- Hands-on Exercise: Persistent Multi-Session AI Workspace
- Summary & Self-Assessment

---

### Part III: Advanced AI Patterns & Enterprise Architecture

#### [Chapter 7: Retrieval-Augmented Generation (RAG) in Angular](book/07-rag-in-angular.md)
- Fundamentals of Vector Embeddings with `text-embedding-004`
- Chunking Strategies and Document Ingestion in Angular
- In-Browser Vector Search vs Remote Vector Databases (Firebase / Cloud SQL / Pinecone)
- Cosine Similarity & Client-Side Semantic Retrieval
- Grounding AI Responses to Custom Documentation and Knowledge Bases
- Hands-on Exercise: Building an In-Browser Document Q&A Assistant
- Summary & Self-Assessment

#### [Chapter 8: Multi-Agent Orchestration & Workflow Automation](book/08-multi-agent-orchestration.md)
- Multi-Agent Systems: Planner, Researcher, Coder, and Critic Architectures
- Orchestrating Sequential and Parallel Agent Workflows in Angular
- State Synchronization across Multiple Agents with Angular Signals
- Human-in-the-Loop (HITL) Interventions & Approval Gates
- Hands-on Exercise: Automated Research & Content Writing Agent Team
- Summary & Self-Assessment

#### [Chapter 9: Edge AI & Local Gemini Nano with Angular](book/09-edge-ai-and-gemini-nano.md)
- Introduction to On-Device AI with Chrome Built-in AI (`window.ai` / Prompt API)
- Offline-First AI Capabilities with Gemini Nano
- Hybrid AI Routing: Smart Fallback between Local Nano and Cloud Gemini
- Zero-Latency UI Enhancements: Real-time Proofreading, Sentiment, and Summarization
- Hands-on Exercise: Privacy-Preserving On-Device Note Assistant
- Summary & Self-Assessment

---

### Part IV: Production, Testing & Full-Featured Capstone Projects

#### [Chapter 10: Security, Guardrails & Production Deployment](book/10-security-guardrails-and-production.md)
- API Key Protection Strategies: Backend Proxies, Angular SSR & Firebase AI Logic
- Mitigating Prompt Injections, Jailbreaks, and Output Safety Filters
- Performance Optimization: Response Caching, Debouncing, and Token Budgeting
- Telemetry, Latency Tracking, and AI Observability
- Deploying to Google Cloud Run, Firebase App Hosting, and Vercel
- Summary & Self-Assessment

#### [Chapter 11: Capstone Project 1 — SmartDesk: Autonomous Support & Operations Desk](book/11-capstone-smartdesk-agent.md)
- Project Architecture & Requirements
- Autonomous Ticket Categorization, Priority Triage & Routing
- Integrating RAG for Policy Lookup and Tool Calling for Actions (Refunds, Escalations)
- Real-Time Activity Feed & Human-in-the-Loop Review Dashboard
- Complete Implementation Walkthrough & Code Review

#### [Chapter 12: Capstone Project 2 — OmniStudio: Multimodal Content Creation Suite](book/12-capstone-omnistudio-content-suite.md)
- Project Architecture & Design Vision
- Collaborative Multi-Agent Content Pipeline (Idea -> Outline -> Draft -> Critique -> Media)
- Multimodal Asset Generation & Live Markdown/Code Previewing
- Exporting to Production Channels & State Persistence
- Complete Implementation Walkthrough & Code Review
