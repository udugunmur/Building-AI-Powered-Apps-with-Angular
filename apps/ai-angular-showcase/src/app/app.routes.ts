import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    title: 'Showcase Hub | Building AI-Powered Apps with Angular'
  },
  {
    path: 'streaming-chat',
    loadComponent: () => import('./features/streaming-chat/streaming-chat.component').then(m => m.StreamingChatComponent),
    title: 'Chapter 2: Streaming Chat | Angular AI'
  },
  {
    path: 'multimodal-vision',
    loadComponent: () => import('./features/multimodal-vision/multimodal-vision.component').then(m => m.MultimodalVisionComponent),
    title: 'Chapter 3: Multimodal Vision | Angular AI'
  },
  {
    path: 'structured-forms',
    loadComponent: () => import('./features/structured-forms/structured-forms.component').then(m => m.StructuredFormsComponent),
    title: 'Chapter 4: Structured Forms | Angular AI'
  },
  {
    path: 'function-calling',
    loadComponent: () => import('./features/function-calling/function-calling.component').then(m => m.FunctionCallingComponent),
    title: 'Chapter 5: Function Calling Tools | Angular AI'
  },
  {
    path: 'memory-store',
    loadComponent: () => import('./features/memory-store/memory-store.component').then(m => m.MemoryStoreComponent),
    title: 'Chapter 6: Memory & Context | Angular AI'
  },
  {
    path: 'client-rag',
    loadComponent: () => import('./features/client-rag/client-rag.component').then(m => m.ClientRagComponent),
    title: 'Chapter 7: In-Browser RAG | Angular AI'
  },
  {
    path: 'multi-agent',
    loadComponent: () => import('./features/multi-agent/multi-agent.component').then(m => m.MultiAgentComponent),
    title: 'Chapter 8: Multi-Agent Team | Angular AI'
  },
  {
    path: 'local-nano',
    loadComponent: () => import('./features/local-nano/local-nano.component').then(m => m.LocalNanoComponent),
    title: 'Chapter 9: Local Gemini Nano | Angular AI'
  },
  {
    path: 'smartdesk',
    loadComponent: () => import('./features/smartdesk-capstone/smartdesk-capstone.component').then(m => m.SmartdeskCapstoneComponent),
    title: 'Chapter 11: SmartDesk Capstone | Angular AI'
  },
  {
    path: 'omnistudio',
    loadComponent: () => import('./features/omnistudio-capstone/omnistudio-capstone.component').then(m => m.OmnistudioCapstoneComponent),
    title: 'Chapter 12: OmniStudio Capstone | Angular AI'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
