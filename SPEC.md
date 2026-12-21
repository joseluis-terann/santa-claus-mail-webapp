# Especificación: La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta dirigida a Santa Claus indicando su nombre, su ciudad y su mensaje, y recibir al instante una respuesta cálida en formato de postal navideña, además de consultar las cartas enviadas recientemente en el buzón compartido.

La aplicación está diseñada como base full-stack lista para ejecutarse en contenedores y desplegarse en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework**: Next.js `16.5.1` (App Router, `output: "standalone"`, `cacheComponents: true`)
- **Lenguaje**: TypeScript (`^5`)
- **UI y estilos**: React `19.3.1` y Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Tipografía**: `Lora` (serif para encabezados y postal) y `Plus Jakarta Sans` (sans-serif para formularios e interfaz) mediante `next/font/google`
- **Runtime / Empaquetado**: Node.js 22 (`node:22-alpine` en producción)
- **Calidad de código**: ESLint (`eslint-config-next`) y verificación de tipos con `tsc`

---

## 3. Funcionalidades

### Formulario de envío
- Ubicado en el panel izquierdo de `src/app/page.tsx`.
- Incluye tres campos obligatorios:
  - **Tu nombre** (hasta 80 caracteres)
  - **Tu ciudad** (hasta 80 caracteres)
  - **Tu carta para Santa** (máximo **500 caracteres**, con contador visible en tiempo real)
- **Chips de sugerencias rápidas**: botones predefinidos que rellenan el campo de la carta con mensajes navideños de ejemplo.
- Validación tanto en cliente como en servidor (campos no vacíos y límite de 500 caracteres).
- Estado de carga visual al enviar: *"Los elfos están entregando tu carta..."*.

### Postal de Santa
- Ubicada en la pestaña **"Postal de Santa"** del buzón postal navideño (panel derecho).
- Antes del primer envío muestra un estado vacío orientativo.
- Tras enviar una carta (o seleccionar una del historial), despliega la respuesta de Santa en formato de **postal navideña** con borde postal clásico, sello del Polo Norte, fecha, destinatario, ciudad de destino, respuesta generada y un recuadro con el texto original de la carta enviada.

### Cartas recientes
- Ubicada en la pestaña **"Cartas recientes"** del buzón postal navideño.
- Consulta `GET /api/carta` (con `Cache-Control: no-store`) para mostrar la lista actualizada de cartas enviadas al servidor, ordenadas de la más reciente a la más antigua.
- Cada elemento muestra el nombre del remitente, la ciudad, la fecha/hora, el texto de la carta y un botón **"Ver postal"** para abrir su respuesta en la pestaña **"Postal de Santa"**.

---

## 4. Estructura de archivos

```text
.
├── .dockerignore              # Excluye node_modules, .next, .git y .env* del contexto Docker
├── .gcloudignore              # Excluye artefactos locales y .env* al desplegar con gcloud
├── .gitignore                 # Reglas estándar de Next.js más exclusión de .env*
├── Dockerfile                 # Imagen multi-etapa (deps -> builder -> runner) en puerto 8080
├── SPEC.md                    # Documentación técnica y funcional de la aplicación
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
└── src/
    ├── app/
    │   ├── api/
    │   │   └── carta/
    │   │       └── route.ts   # Endpoints POST (validar/guardar/responder) y GET (listar)
    │   ├── globals.css        # Estilos base de Tailwind CSS y clase .postal-borde
    │   ├── layout.tsx         # Layout raíz, fuentes Google y metadatos en español
    │   └── page.tsx           # Interfaz principal en dos paneles (formulario + buzón)
    └── lib/
        └── santa.ts           # Tipos, plantillas, generarRespuesta() y almacén en memoria
```

---

## 5. Cómo correr en local

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```
   Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

3. **Verificar tipos, linter y compilación de producción**:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

4. **Probar el build `standalone` localmente** (opcional, simulando el puerto de Cloud Run):
   ```bash
   PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
   ```

---

## 6. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado para escuchar en `0.0.0.0:8080` con usuario no-root (`nextjs`), y los archivos `.dockerignore` y `.gcloudignore`.

### Despliegue directo desde el código fuente

```bash
gcloud run deploy la-correspondencia-de-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080
```

### Alternativa con build manual en Artifact Registry

```bash
# 1. Construir y subir la imagen
gcloud builds submit --tag REGION-docker.pkg.dev/PROJECT_ID/REPO/la-correspondencia-de-santa:latest

# 2. Desplegar en Cloud Run
gcloud run deploy la-correspondencia-de-santa \
  --image REGION-docker.pkg.dev/PROJECT_ID/REPO/la-correspondencia-de-santa:latest \
  --region REGION \
  --allow-unauthenticated \
  --port 8080
```

---

## 7. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora**: la función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre cuatro plantillas festivas en español que personalizan el nombre, la ciudad, un extracto de la carta y mencionan a los elfos, a Rodolfo o al trineo. Se mantuvo una firma limpia y aislada para facilitar su reemplazo futuro.
- **Almacenamiento en memoria del servidor**: las cartas se guardan en un arreglo en `globalThis` dentro de `src/lib/santa.ts` (con un tope de 50 registros recientes) para evitar dependencias externas en esta etapa. En Cloud Run, cada instancia mantiene su propia memoria y los datos se reinician cuando la instancia se recicla o escala a cero.
- **Endpoint `GET /api/carta` dinámico**: se utiliza `connection()` de `next/server` y el encabezado `Cache-Control: no-store` para evitar que Next.js 16 prerenderice o cachee estáticamente la lista de cartas durante el build.
- **Empaquetado `standalone` para contenedores**: reduce el tamaño de la imagen final de Docker al copiar únicamente `.next/standalone`, `.next/static` y `public`.

---

## 8. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa**: reemplazar la implementación actual de `generarRespuesta` en `src/lib/santa.ts` por una llamada asíncrona a un LLM (por ejemplo, Gemini API) que genere respuestas personalizadas según el contenido de cada carta, conservando la validación y el tono festivo.
- **Persistencia permanente de las cartas**: migrar el almacén en memoria hacia una base de datos persistente (como Cloud Firestore, Cloud SQL / PostgreSQL o Supabase) para que las cartas recientes no se pierdan entre reinicios o múltiples réplicas en Cloud Run.
- **Mejoras opcionales de producción**: incorporar paginación en `GET /api/carta`, moderación de contenido antes de mostrar cartas públicas en "Cartas recientes" y pruebas automatizadas (unitarias y E2E).
