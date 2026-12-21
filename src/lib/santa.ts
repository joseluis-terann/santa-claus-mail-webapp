export const MAX_CARTA_LENGTH = 500;
const MAX_CARTAS_EN_MEMORIA = 50;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  fecha: string;
}

type PlantillaSanta = (datos: {
  nombre: string;
  ciudad: string;
  extracto: string;
}) => string;

const PLANTILLAS_RESPUESTA: PlantillaSanta[] = [
  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Querido/a ${nombre}:

Muchas gracias por enviarme tu carta desde ${ciudad}. La leí junto a la chimenea mientras tomaba un vaso de leche tibia y galletas recién horneadas.

Me emocionó mucho leer tus palabras ("${extracto}"). Ya compartí tu mensaje con los elfos del taller, quienes están trabajando con mucha alegría, y le pedí a Rodolfo que vaya preparando su nariz brillante para guiar el trineo en nuestra ruta hacia ${ciudad}.

Sigue portándote con ese corazón tan generoso. ¡Nos vemos muy pronto bajo las estrellas de Nochebuena!

Con mucho cariño,
Santa Claus
Polo Norte`,

  ({ nombre, ciudad, extracto }) =>
    `¡Feliz Navidad anticipada, ${nombre}!

Gracias de todo corazón por tu hermosa carta llegada hoy mismo desde ${ciudad}. El correo mágico del Polo Norte nunca falla cuando alguien escribe con tanta ilusión.

Guardé con especial cuidado lo que me contaste ("${extracto}"). Los elfos ya están revisando la lista de buenos deseos en el taller, y mientras tanto yo termino de pulir los cascabeles del trineo para que el viaje hasta ${ciudad} sea inolvidable.

Mantén viva la magia de estas fiestas y disfruta cada momento en familia.

Un abrazo gigante desde la nieve,
Santa Claus
Taller del Polo Norte`,

  ({ nombre, ciudad, extracto }) =>
    `¡Jo, jo, jo! Hola, ${nombre}:

Qué alegría recibir noticias tuyas desde ${ciudad}. Muchas gracias por tomarte el tiempo de escribirme esta carta tan especial.

Leí con una gran sonrisa tu mensaje ("${extracto}"). Rodolfo y los demás renos ya están practicando sus vuelos nocturnos, y los elfos empacan regalos con papel dorado mientras tararean villancicos pensando en nuestra parada en ${ciudad}.

Nunca dejes de soñar en grande. ¡La magia navideña siempre encuentra el camino hacia tu hogar!

Con todo mi afecto,
Santa Claus
Polo Norte`,

  ({ nombre, ciudad, extracto }) =>
    `Querido/a ${nombre}, hasta ${ciudad} te envío este saludo lleno de nieve y alegría:

Agradezco muchísimo tu carta; llegó justo a tiempo en el saco de correspondencia urgente. Tus palabras ("${extracto}") alegraron toda la tarde en el Polo Norte.

Los elfos ya tomaron nota en el gran libro dorado y el trineo está casi listo para despegar. Rodolfo me aseguró que no perderá de vista las luces de ${ciudad} en la noche más mágica del año.

Te deseo una Navidad cálida, luminosa y llena de abrazos.

Con cariño festivo,
Santa Claus
Oficina Postal del Polo Norte`,
];

function crearExtracto(carta: string): string {
  const limpia = carta.replace(/\s+/g, " ").trim();
  if (limpia.length <= 80) {
    return limpia;
  }
  return `${limpia.slice(0, 77).trimEnd()}...`;
}

/**
 * Genera la respuesta de Santa Claus a partir de los datos de la carta.
 * Diseñada para poder reemplazarse fácilmente en el futuro por una llamada
 * a un modelo de IA sin alterar el contrato de la API.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const extracto = crearExtracto(carta);

  const indice = Math.floor(Math.random() * PLANTILLAS_RESPUESTA.length);
  const plantilla = PLANTILLAS_RESPUESTA[indice];

  return plantilla({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    extracto,
  });
}

const globalForSanta = globalThis as typeof globalThis & {
  __santaCartasStore?: CartaRegistro[];
};

function getStore(): CartaRegistro[] {
  if (!globalForSanta.__santaCartasStore) {
    globalForSanta.__santaCartasStore = [];
  }
  return globalForSanta.__santaCartasStore;
}

export function guardarCarta(
  input: CartaInput,
  respuestaPersonalizada?: string
): CartaRegistro {
  const nombre = input.nombre.trim();
  const ciudad = input.ciudad.trim();
  const carta = input.carta.trim();

  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre,
    ciudad,
    carta,
    respuesta:
      respuestaPersonalizada?.trim() ||
      generarRespuesta({ nombre, ciudad, carta }),
    fecha: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);
  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }

  return registro;
}

export function obtenerCartasRecientes(): CartaRegistro[] {
  return [...getStore()];
}
