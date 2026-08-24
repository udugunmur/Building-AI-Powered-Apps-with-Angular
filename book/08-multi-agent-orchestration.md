# Chapter 8: Multi-Agent Orchestration & Workflow Automation

## Technical Requirements
- Angular 19+ Signal Services
- Multi-Role Prompting & System Instructions
- Step-by-Step Agent State Machines

---

## 8.1 Multi-Agent Architecture: Planner, Researcher, Coder, Critic

```
                       ┌─────────────────────────┐
                       │  User Goal / Objective  │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │      Planner Agent      │
                       │ (Decomposes task items) │
                       └────────────┬────────────┘
                                    │
              ┌─────────────────────┴─────────────────────┐
              │                                           │
              ▼                                           ▼
┌───────────────────────────┐               ┌───────────────────────────┐
│     Researcher Agent      │               │        Coder Agent        │
│   (Retrieves knowledge)   │               │   (Synthesizes solution)  │
└─────────────┬─────────────┘               └─────────────┬─────────────┘
              │                                           │
              └─────────────────────┬─────────────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │      Critic Agent       │
                       │   (Validates Quality)   │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │ Human Approval / Finish │
                       └─────────────────────────┘
```

---

## 8.2 Implementing Human-In-The-Loop (HITL) in Angular

Human-in-the-loop workflows pause agent execution at critical decision checkpoints, rendering an interactive approval dialog in Angular before destructive or high-impact actions occur.
