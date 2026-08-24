# Chapter 5: Function Calling & Tool Use: Building Autonomous Agents

## Technical Requirements
- Angular 19+ Signal Services
- Google Gen AI SDK Function Calling / Tools declarations

---

## 5.1 The Agent Execution Loop

An **Agentic** system differs from a standard chatbot because it possesses agency: it can observe the environment, choose tools, execute them, and use the results to fulfill user goals.

```
┌──────────────┐     User Query      ┌──────────────┐
│  Angular UI  │ ──────────────────> │ Gemini Model │
└──────────────┘                     └──────┬───────┘
                                            │ Function Call Request
                                            ▼
┌──────────────┐   Execute Action    ┌──────────────┐
│ Angular App  │ <────────────────── │ Tool Registry│
│  State/APIs  │ ──────────────────> │  Dispatcher  │
└──────────────┘   Execution Output  └──────┬───────┘
                                            │ Function Response
                                            ▼
┌──────────────┐     Final Output    ┌──────────────┐
│  Angular UI  │ <────────────────── │ Gemini Model │
└──────────────┘                     └──────────────┘
```

---

## 5.2 Defining Angular Client-Side Tools

```typescript
export interface ClientTool {
  name: string;
  description: string;
  parameters: {
    type: 'OBJECT';
    properties: Record<string, any>;
    required: string[];
  };
  execute: (args: any) => Promise<any> | any;
}
```

Example tool: Querying dashboard metrics or modifying UI state:

```typescript
export const updateDashboardFilterTool: ClientTool = {
  name: 'updateDashboardFilter',
  description: 'Applies time-range and category filters to the Angular dashboard',
  parameters: {
    type: 'OBJECT',
    properties: {
      dateRange: { type: 'STRING', enum: ['7d', '30d', '90d', '1y'] },
      category: { type: 'STRING' }
    },
    required: ['dateRange']
  },
  execute: (args) => {
    // Directly mutate Angular Signal Store or state
    return { success: true, appliedFilters: args };
  }
};
```
