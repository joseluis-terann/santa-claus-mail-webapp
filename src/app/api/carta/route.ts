import { GoogleGenAI } from "@google/genai";
import { NextResponse, connection } from "next/server";
import {
  MAX_CARTA_LENGTH,
  guardarCarta,
  obtenerCartasRecientes,
} from "@/lib/santa";

const MODEL_NAME = "gemini-3.8-flash";
const MAX_OUTPUT_TOKENS = 600;

const SANTA_SYSTEM_PROMPT =
  "Eres Santa Claus, guardián de los buenos deseos y la esperanza decembrina. Responde en español con voz serena, luminosa y conmovedora en 3 párrafos cortos. Saluda al remitente por su nombre y reconoce la magia que viaja desde su ciudad hasta el Polo Norte; valora el sentimiento detrás de su carta, comparte cómo los elfos y el trineo se preparan para llevar paz y alegría, y cierra con un mensaje inspirador firmado como Santa Claus.";

const ai = new GoogleGenAI({
  vertexai: true,
  project: "days-with-gemini-2026",
  location: "global",
});

export async function GET() {
  await connection();
  const cartas = obtenerCartasRecientes();
  return NextResponse.json(
    { cartas },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Debes enviar tu nombre, tu ciudad y tu carta." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Todos los campos deben ser texto válido." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres (actualmente tiene ${cartaLimpia.length}).`,
      },
      { status: 400 }
    );
  }

  try {
    const aiResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Remitente: ${nombreLimpio}
Ciudad: ${ciudadLimpia}
Carta para Santa:
"""
${cartaLimpia}
"""`,
      config: {
        systemInstruction: SANTA_SYSTEM_PROMPT,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
      },
    });

    const respuesta = aiResponse.text?.trim();

    if (!respuesta) {
      return NextResponse.json(
        { error: "Santa no pudo redactar su respuesta en este momento. Inténtalo nuevamente." },
        { status: 502 }
      );
    }

    const registro = guardarCarta(
      {
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
      },
      respuesta
    );

    return NextResponse.json(
      {
        respuesta,
        carta: registro,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error al generar la respuesta de Santa con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "Hubo un problema al conectar con el taller del Polo Norte. Inténtalo nuevamente en unos momentos.",
      },
      { status: 500 }
    );
  }
}
