# Chapter 11: Capstone Project 1 — SmartDesk: Autonomous Support & Operations Desk

## Project Overview
SmartDesk is an enterprise-grade agentic support and IT operations portal built entirely with modern Angular and Google Gemini models.

---

## Core Capabilities
1. **Intelligent Ticket Triage**: Automatically categorizes inbound user issues, assesses urgency (P1 to P4), and extracts structured metadata.
2. **Autonomous Policy Lookup (RAG)**: Queries company refund, SLA, and security policies to draft compliant resolution steps.
3. **Tool-Driven Action Execution**:
   - `lookupCustomerAccount`: Retrieves account status and billing history.
   - `processRefund`: Initiates refund workflows with human manager approval.
   - `escalateToEngineer`: Creates JIRA / GitHub issues for bugs.
4. **Live Activity Stream & Human-in-the-Loop Review**: Real-time signal updates showing agent thinking, tools invoked, and execution logs.
