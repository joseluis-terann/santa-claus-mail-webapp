# La Correspondencia de Santa

Aplicación web full-stack construida con **Next.js (App Router)**, **TypeScript** y **Tailwind CSS** que permite enviar cartas a Santa Claus, recibir respuestas generadas con **Gemini** en Vertex AI en formato de postal navideña y consultar las cartas recientes.

## Información del despliegue y configuración

- **URL en producción:** https://clase-4-875007324812.us-central1.run.app
- **Servicio de datos:** Cloud Firestore (modo Native, colección `cartas`)
- **Modelo de IA:** `gemini-3.8-flash` (Vertex AI, ubicación `global`)

### System Prompt (`SANTA_SYSTEM_PROMPT`)

```text
Eres Santa Claus, guardián de los buenos deseos y la esperanza decembrina. Responde en español con voz serena, luminosa y conmovedora en 3 párrafos cortos. Saluda al remitente por su nombre y reconoce la magia que viaja desde su ciudad hasta el Polo Norte; valora el sentimiento detrás de su carta, comparte cómo los elfos y el trineo se preparan para llevar paz y alegría, y cierra con un mensaje inspirador firmado como Santa Claus.
```

## Ejecución local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.
