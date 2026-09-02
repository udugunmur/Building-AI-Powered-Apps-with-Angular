# Capítulo 5: Llamadas a funciones y uso de herramientas: Construcción de agentes autónomos

## Requisitos técnicos
- Servicios con Signals de Angular 19+
- Declaraciones de Llamadas a Funciones / Herramientas del SDK de Google Gen AI

---

## 5.1 El bucle de ejecución del agente

Un sistema **Agéntico** se diferencia de un chatbot estándar porque posee capacidad de acción: puede observar el entorno, elegir herramientas, ejecutarlas y utilizar los resultados para cumplir los objetivos del usuario.

```
┌──────────────┐ Consulta de Usuario ┌──────────────┐
│  UI Angular  │ ──────────────────> │ Modelo Gemini│
└──────────────┘                     └──────┬───────┘
                                            │ Petición de Llamada a Función
                                            ▼
┌──────────────┐  Ejecutar Acción    ┌──────────────┐
│  App Angular │ <────────────────── │ Registro de  │
│ Estados/APIs │ ──────────────────> │ Herramientas │
└──────────────┘ Salida de Ejecución └──────┬───────┘
                                            │ Respuesta de la Función
                                            ▼
┌──────────────┐   Salida Final      ┌──────────────┐
│  UI Angular  │ <────────────────── │ Modelo Gemini│
└──────────────┘                     └──────────────┘
```

---

## 5.2 Definición de herramientas del lado del cliente en Angular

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

Ejemplo de herramienta: Consultar métricas del panel de control o modificar el estado de la interfaz:

```typescript
export const updateDashboardFilterTool: ClientTool = {
  name: 'updateDashboardFilter',
  description: 'Aplica filtros de rango temporal y categoría al panel de control de Angular',
  parameters: {
    type: 'OBJECT',
    properties: {
      dateRange: { type: 'STRING', enum: ['7d', '30d', '90d', '1y'] },
      category: { type: 'STRING' }
    },
    required: ['dateRange']
  },
  execute: (args) => {
    // Mutar directamente el Signal Store o el estado de Angular
    return { success: true, appliedFilters: args };
  }
};
```
