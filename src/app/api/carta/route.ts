import { NextResponse, connection } from "next/server";
import {
  MAX_CARTA_LENGTH,
  guardarCarta,
  obtenerCartasRecientes,
} from "@/lib/santa";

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

  const registro = guardarCarta({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    carta: cartaLimpia,
  });

  return NextResponse.json(
    {
      carta: registro,
      respuesta: registro.respuesta,
    },
    { status: 201 }
  );
}
