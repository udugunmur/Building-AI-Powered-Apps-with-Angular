# Capítulo 9: IA en el dispositivo (Edge AI) y Gemini Nano local con Angular

## Requisitos técnicos
- Navegador Chromium moderno compatible con las APIs de IA integradas de Chrome / Prompt API (`window.ai` o `window.model`)
- Enrutamiento alternativo en la nube mediante `@google/genai`

---

## 9.1 La promesa de la IA en el dispositivo

Ejecutar modelos de lenguaje pequeños directamente en la máquina cliente ofrece:
- **Latencia cero**: Sin saltos de red ni demoras de cola.
- **Privacidad total**: Los datos sensibles del usuario nunca abandonan el dispositivo.
- **Costes de API nulos**: Se ejecuta íntegramente en la NPU/GPU/CPU local del usuario.
- **Capacidad sin conexión**: Funciona completamente sin acceso a Internet.

---

## 9.2 Estrategia de enrutamiento híbrido

Un servicio inteligente de Angular comprueba la disponibilidad del modelo local:
1. Si `window.ai` está disponible y la tarea es de baja complejidad (ej. corrección de textos, etiquetado de palabras clave, análisis de sentimiento), se enruta a **Gemini Nano**.
2. Si se requiere razonamiento complejo, análisis multimodal o ejecución de herramientas, se enruta a **Cloud Gemini 2.5 Flash / Pro**.
