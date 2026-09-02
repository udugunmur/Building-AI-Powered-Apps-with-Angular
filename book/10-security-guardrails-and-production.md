# Capítulo 10: Seguridad, barreras de contención (Guardrails) y despliegue a producción

## Requisitos técnicos
- Angular SSR (Renderizado del lado del servidor) o Cloud Functions / Firebase AI Logic
- Configuración de Política de Seguridad de Contenido (CSP) y CORS

---

## 10.1 Protección de claves de API en producción

Nunca expongas claves de API sin procesar en los paquetes JavaScript de producción del lado del cliente. Las estrategias de producción incluyen:
1. **Angular SSR / Proxy de API en Node.js**: El servidor de Angular realiza las llamadas autenticadas a Gemini en el lado del servidor.
2. **Firebase AI Logic**: SDK de cliente seguro con Firebase App Check y reglas de seguridad granulares.
3. **Google Cloud Vertex AI**: Cuentas de servicio autenticadas mediante IAM.

---

## 10.2 Defensa contra inyecciones de prompts y jailbreaks
- Aplicación estricta de esquemas para entradas y salidas del modelo.
- Desinfección de entradas previas a la ejecución y barreras heurísticas para prompts.
- Limitación de tasa (rate limiting) por IP y tokens de autenticación de usuario.
