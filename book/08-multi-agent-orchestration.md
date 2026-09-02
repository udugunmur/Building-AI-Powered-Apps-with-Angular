# Capítulo 8: Orquestación multiagente y automatización de flujos de trabajo

## Requisitos técnicos
- Servicios con Signals de Angular 19+
- Prompting para múltiples roles e instrucciones del sistema
- Máquinas de estado de agentes paso a paso

---

## 8.1 Arquitectura multiagente: Planificador, Investigador, Desarrollador, Crítico

```
                       ┌─────────────────────────┐
                       │  Objetivo del Usuario   │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │   Agente Planificador   │
                       │(Descompone tareas/ítems)│
                       └────────────┬────────────┘
                                    │
              ┌─────────────────────┴─────────────────────┐
              │                                           │
              ▼                                           ▼
┌───────────────────────────┐               ┌───────────────────────────┐
│    Agente Investigador    │               │    Agente Desarrollador   │
│ (Recupera conocimiento)   │               │   (Sintetiza la solución) │
└─────────────┬─────────────┘               └─────────────┬─────────────┘
              │                                           │
              └─────────────────────┬─────────────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │      Agente Crítico     │
                       │   (Valida la Calidad)   │
                       └────────────┬────────────┘
                                    │
                                    ▼
                       ┌─────────────────────────┐
                       │ Aprobación Humana / Fin │
                       └─────────────────────────┘
```

---

## 8.2 Implementación de Intervención Humana (Human-In-The-Loop - HITL) en Angular

Los flujos de trabajo con intervención humana (*human-in-the-loop*) pausan la ejecución del agente en puntos de decisión críticos, presentando un diálogo interactivo de aprobación en Angular antes de que se ejecuten acciones destructivas o de alto impacto.
