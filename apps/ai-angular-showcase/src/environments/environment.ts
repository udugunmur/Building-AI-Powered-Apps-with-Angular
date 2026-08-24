export const environment = {
  production: false,
  geminiApiKey: '',
  defaultModel: 'gemini-2.5-flash',
  supportedModels: [
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Fast, multimodal, optimized for streaming & tool use' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: 'Complex reasoning, coding & in-depth agentic planning' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Next-gen low latency model' }
  ]
};
