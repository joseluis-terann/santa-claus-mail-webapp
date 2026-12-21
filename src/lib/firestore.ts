import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const COLECCION_CARTAS = "cartas";
const LIMITE_CARTAS_RECIENTES = 20;

export interface GuardarCartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
}

export interface CartaPublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string;
}

const globalForFirestore = globalThis as typeof globalThis & {
  __santaFirestoreClient?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalForFirestore.__santaFirestoreClient) {
    globalForFirestore.__santaFirestoreClient = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || "days-with-gemini-2026",
    });
  }
  return globalForFirestore.__santaFirestoreClient;
}

function normalizarTimestamp(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }
  if (
    valor &&
    typeof valor === "object" &&
    "toDate" in valor &&
    typeof (valor as { toDate: unknown }).toDate === "function"
  ) {
    return (valor as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof valor === "string") {
    return valor;
  }
  return new Date().toISOString();
}

export async function guardarCartaEnFirestore({
  nombre,
  ciudad,
  carta,
  respuesta,
}: GuardarCartaFirestoreInput): Promise<string> {
  const db = getFirestoreClient();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function obtenerCartasRecientesFirestore(): Promise<
  CartaPublica[]
> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(LIMITE_CARTAS_RECIENTES)
    .select("nombre", "ciudad", "respuesta", "createdAt")
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      createdAt: normalizarTimestamp(data.createdAt),
    };
  });
}
