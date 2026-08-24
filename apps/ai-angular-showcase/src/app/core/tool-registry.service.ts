import { Injectable, signal } from '@angular/core';

export interface ToolParameterSchema {
  type: string;
  properties: Record<string, { type: string; description?: string; enum?: string[] }>;
  required: string[];
}

export interface AgentTool {
  name: string;
  description: string;
  parameters: ToolParameterSchema;
  execute: (args: Record<string, any>) => Promise<any> | any;
}

export interface ToolExecutionLog {
  id: string;
  toolName: string;
  args: Record<string, any>;
  result: any;
  timestamp: Date;
  status: 'success' | 'failed';
}

@Injectable({
  providedIn: 'root'
})
export class ToolRegistryService {
  private tools = new Map<string, AgentTool>();
  executionHistory = signal<ToolExecutionLog[]>([]);

  constructor() {
    this.registerDefaultTools();
  }

  registerTool(tool: AgentTool) {
    this.tools.set(tool.name, tool);
  }

  getTools(): AgentTool[] {
    return Array.from(this.tools.values());
  }

  getToolDeclarations() {
    return this.getTools().map(t => ({
      name: t.name,
      description: t.description,
      parameters: t.parameters
    }));
  }

  async executeTool(name: string, args: Record<string, any>): Promise<any> {
    const tool = this.tools.get(name);
    const logId = crypto.randomUUID();

    if (!tool) {
      const errorLog: ToolExecutionLog = {
        id: logId,
        toolName: name,
        args,
        result: `Tool '${name}' not registered`,
        timestamp: new Date(),
        status: 'failed'
      };
      this.executionHistory.update(h => [errorLog, ...h]);
      throw new Error(`Tool '${name}' not found.`);
    }

    try {
      const result = await tool.execute(args);
      const log: ToolExecutionLog = {
        id: logId,
        toolName: name,
        args,
        result,
        timestamp: new Date(),
        status: 'success'
      };
      this.executionHistory.update(h => [log, ...h]);
      return result;
    } catch (err: any) {
      const log: ToolExecutionLog = {
        id: logId,
        toolName: name,
        args,
        result: err.message || err,
        timestamp: new Date(),
        status: 'failed'
      };
      this.executionHistory.update(h => [log, ...h]);
      throw err;
    }
  }

  private registerDefaultTools() {
    this.registerTool({
      name: 'fetchSystemMetrics',
      description: 'Fetches active server telemetry, CPU, memory, and active user sessions for the dashboard.',
      parameters: {
        type: 'OBJECT',
        properties: {
          timeframe: { type: 'STRING', description: 'Metrics window, e.g. 1h, 24h, 7d', enum: ['1h', '24h', '7d'] },
          metricType: { type: 'STRING', description: 'Specific metric to isolate', enum: ['all', 'cpu', 'memory', 'requests'] }
        },
        required: ['timeframe']
      },
      execute: async (args) => {
        return {
          status: 'healthy',
          timeframe: args['timeframe'] || '1h',
          cpuLoadPercent: 28.4,
          memoryUsageMb: 412,
          activeRequestsPerSec: 1420,
          p99LatencyMs: 42.1
        };
      }
    });

    this.registerTool({
      name: 'queryCustomerDatabase',
      description: 'Searches customer accounts and subscription statuses by email or account ID.',
      parameters: {
        type: 'OBJECT',
        properties: {
          query: { type: 'STRING', description: 'Customer email, name or account ID' }
        },
        required: ['query']
      },
      execute: async (args) => {
        return {
          customerId: 'CUST-88219',
          name: 'Sarah Jenkins',
          email: args['query'],
          tier: 'Enterprise AI Platinum',
          billingStatus: 'Active',
          monthlySpendUsd: 1450.00,
          openTickets: 1
        };
      }
    });

    this.registerTool({
      name: 'calculateFinancialEstimate',
      description: 'Calculates amortized cloud computing and AI token costs based on volume and tier.',
      parameters: {
        type: 'OBJECT',
        properties: {
          monthlyTokens: { type: 'NUMBER', description: 'Estimated monthly token volume' },
          tier: { type: 'STRING', enum: ['flash', 'pro'] }
        },
        required: ['monthlyTokens', 'tier']
      },
      execute: async (args) => {
        const ratePerMillion = args['tier'] === 'pro' ? 2.50 : 0.15;
        const total = (args['monthlyTokens'] / 1_000_000) * ratePerMillion;
        return {
          estimatedMonthlyCostUsd: Number(total.toFixed(2)),
          currency: 'USD',
          ratePerMillionTokens: ratePerMillion
        };
      }
    });
  }
}
