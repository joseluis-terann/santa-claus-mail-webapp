"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { CartaRegistro } from "@/lib/santa";

const MAX_CARTA_LENGTH = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Desear Feliz Navidad",
    texto:
      "Querido Santa, este año quiero desearte una Feliz Navidad a ti, a la Sra. Claus, a Rodolfo y a todos los elfos del taller.",
  },
  {
    etiqueta: "Pedir un libro y paz",
    texto:
      "Hola Santa, me he esforzado mucho este año. Me encantaría recibir un buen libro de aventuras y mucha salud y alegría para mi familia.",
  },
  {
    etiqueta: "Agradecer por este año",
    texto:
      "Querido Santa, solo paso a agradecerte por la magia de cada diciembre y por los momentos bonitos que viví con las personas que quiero.",
  },
  {
    etiqueta: "Saludo para Rodolfo",
    texto:
      "¡Hola Santa! Cuéntale a Rodolfo que dejaremos zanahorias y galletas junto al árbol para cuando pasen con el trineo por nuestra ciudad.",
  },
];

type TabActiva = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(false);

  const cargarRecientes = useCallback(async () => {
    setCargandoRecientes(true);
    try {
      const res = await fetch("/api/carta", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRegistro[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso para no interrumpir la experiencia principal si falla la carga inicial
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    let cancelado = false;

    async function sincronizarInicial() {
      try {
        const res = await fetch("/api/carta", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaRegistro[] };
        if (!cancelado && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial
      }
    }

    void sincronizarInicial();
    return () => {
      cancelado = true;
    };
  }, []);

  function aplicarSugerencia(textoSugerencia: string) {
    setError(null);
    setCarta(textoSugerencia.slice(0, MAX_CARTA_LENGTH));
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaRegistro;
        error?: string;
      };

      if (!res.ok || !data.carta) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Inténtalo nuevamente."
        );
        return;
      }

      setPostalActual(data.carta);
      setCarta("");
      await cargarRecientes();
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Inténtalo otra vez."
      );
    } finally {
      setEnviando(false);
    }
  }

  function verPostalDeHistorial(registro: CartaRegistro) {
    setPostalActual(registro);
    setTabActiva("postal");
  }

  const caracteresActuales = carta.length;
  const cercaDelLimite = caracteresActuales >= 450;

  return (
    <div className="papel-antiguo min-h-screen text-[#1c1917]">
      {/* Encabezado festivo */}
      <header className="border-b-2 border-[#c89b3c]/70 bg-[#0f3325] text-[#fbf3e2] shadow-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f3d999]">
              Servicio Postal del Polo Norte
            </p>
            <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-[#fbf3e2] sm:text-3xl">
              La Correspondencia de Santa
            </h1>
          </div>
          <p className="max-w-md text-sm text-[#e6efe9]">
            Escribe tu carta desde cualquier ciudad del mundo y recibe una
            postal navideña directamente del taller de Santa Claus.
          </p>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-12 lg:gap-8">
        {/* Panel izquierdo: Formulario */}
        <section
          aria-labelledby="titulo-formulario"
          className="lg:col-span-5"
        >
          <div className="rounded-2xl border border-[#c8b08a] bg-[#fbf3e2]/95 p-5 shadow-md sm:p-6">
            <div className="mb-5 border-b border-[#dfd0b4] pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c89b3c]/60 bg-[#781218] px-3 py-1 text-xs font-semibold text-[#fbf3e2]">
                <span aria-hidden="true">✉️</span> Carta exprés al Polo Norte
              </span>
              <h2
                id="titulo-formulario"
                className="mt-2.5 font-serif text-xl font-bold text-[#0f3325] sm:text-2xl"
              >
                Escribe tu carta para Santa
              </h2>
              <p className="mt-1 text-sm text-[#4a3f35]">
                Completa tus datos y cuéntale a Santa tus deseos o saludos de
                Navidad.
              </p>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#1c1917]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía Martínez"
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#bfa57a] bg-[#fffaf0] px-3.5 py-2.5 text-base text-[#1c1917] placeholder-[#8a7a66] shadow-xs transition focus:border-[#781218] focus:outline-none focus:ring-2 focus:ring-[#c89b3c]/40 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#1c1917]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Bogotá, Madrid, Ciudad de México..."
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#bfa57a] bg-[#fffaf0] px-3.5 py-2.5 text-base text-[#1c1917] placeholder-[#8a7a66] shadow-xs transition focus:border-[#781218] focus:outline-none focus:ring-2 focus:ring-[#c89b3c]/40 disabled:opacity-60"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#1c1917]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold ${
                      cercaDelLimite ? "text-[#781218]" : "text-[#5c4e3e]"
                    }`}
                  >
                    {caracteresActuales} / {MAX_CARTA_LENGTH}
                  </span>
                </div>

                {/* Chips de sugerencias rápidas */}
                <div className="mb-2.5">
                  <p className="mb-1.5 text-xs font-medium text-[#5c4e3e]">
                    Sugerencias rápidas:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGERENCIAS_RAPIDAS.map((sug) => (
                      <button
                        key={sug.etiqueta}
                        type="button"
                        disabled={enviando}
                        onClick={() => aplicarSugerencia(sug.texto)}
                        className="rounded-full border border-[#b6862c]/70 bg-[#f4e7cd] px-3 py-1 text-xs font-semibold text-[#0f3325] transition hover:border-[#781218] hover:bg-[#781218] hover:text-[#fbf3e2] focus:outline-none focus:ring-2 focus:ring-[#c89b3c]/50 disabled:opacity-50"
                      >
                        + {sug.etiqueta}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  id="carta"
                  name="carta"
                  required
                  rows={5}
                  maxLength={MAX_CARTA_LENGTH}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año..."
                  disabled={enviando}
                  className="w-full resize-y rounded-xl border border-[#bfa57a] bg-[#fffaf0] px-3.5 py-2.5 text-base leading-relaxed text-[#1c1917] placeholder-[#8a7a66] shadow-xs transition focus:border-[#781218] focus:outline-none focus:ring-2 focus:ring-[#c89b3c]/40 disabled:opacity-60"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#781218]/40 bg-[#f9e6e7] px-3.5 py-2.5 text-sm font-semibold text-[#640e13]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#c89b3c]/70 bg-[#781218] px-5 py-3 text-base font-semibold text-[#fbf3e2] shadow-sm transition hover:bg-[#5e0e13] focus:outline-none focus:ring-2 focus:ring-[#c89b3c] focus:ring-offset-2 focus:ring-offset-[#fbf3e2] disabled:cursor-not-allowed disabled:bg-[#8c4347]"
              >
                {enviando ? (
                  <>
                    <span
                      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#f3d999] border-t-transparent"
                      aria-hidden="true"
                    />
                    <span>Los elfos están entregando tu carta...</span>
                  </>
                ) : (
                  <span>Enviar carta al Polo Norte</span>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Panel derecho: Buzón postal navideño */}
        <section aria-labelledby="titulo-buzon" className="lg:col-span-7">
          <div className="flex h-full flex-col rounded-2xl border border-[#c8b08a] bg-[#fbf3e2]/95 shadow-md">
            {/* Barra de pestañas */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-2xl border-b border-[#c8b08a] bg-[#efe1c6] px-4 py-3 sm:px-6">
              <h2
                id="titulo-buzon"
                className="font-serif text-lg font-bold text-[#0f3325]"
              >
                Buzón Postal Navideño
              </h2>

              <div
                role="tablist"
                aria-label="Secciones del buzón postal"
                className="inline-flex rounded-xl border border-[#bfa57a] bg-[#e5d2af] p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    tabActiva === "postal"
                      ? "bg-[#0f3325] text-[#fbf3e2] shadow-xs"
                      : "text-[#2c251f] hover:text-[#0f3325]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => {
                    setTabActiva("recientes");
                    void cargarRecientes();
                  }}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    tabActiva === "recientes"
                      ? "bg-[#0f3325] text-[#fbf3e2] shadow-xs"
                      : "text-[#2c251f] hover:text-[#0f3325]"
                  }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            {/* Contenido de las pestañas */}
            <div className="flex-1 p-4 sm:p-6">
              {tabActiva === "postal" ? (
                enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#bfa57a] bg-[#f6ebd4] p-6 text-center">
                    <div
                      className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c89b3c] bg-[#781218] text-2xl shadow-xs"
                      aria-hidden="true"
                    >
                      🛷
                    </div>
                    <p className="font-serif text-lg font-bold text-[#0f3325]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-1 max-w-sm text-sm text-[#4a3f35]">
                      Rodolfo está iluminando el camino hacia el escritorio de
                      Santa Claus.
                    </p>
                  </div>
                ) : postalActual ? (
                  /* Formato de postal navideña */
                  <article className="postal-borde rounded-2xl p-2 shadow-sm">
                    <div className="rounded-xl border border-[#c8b08a] bg-[#fffaf0] p-5 sm:p-7">
                      {/* Cabecera de la postal con sello y matasellos */}
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dfd0b4] pb-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#781218]">
                            Correo Aéreo del Polo Norte
                          </p>
                          <p className="mt-1 font-serif text-xl font-bold text-[#0f3325]">
                            Para: {postalActual.nombre}
                          </p>
                          <p className="text-sm font-medium text-[#4a3f35]">
                            Destino: {postalActual.ciudad}
                          </p>
                        </div>

                        {/* Sello postal */}
                        <div className="flex items-center gap-3">
                          <div className="hidden text-right sm:block">
                            <span className="inline-block rounded-full border border-[#8a6116] bg-[#f4e7cd] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#6e4b0c]">
                              Polo Norte · Oficial
                            </span>
                            <p className="mt-1 text-xs text-[#5c4e3e]">
                              {formatearFecha(postalActual.fecha)}
                            </p>
                          </div>
                          <div
                            aria-hidden="true"
                            className="flex h-16 w-14 flex-col items-center justify-center rounded-md border-2 border-dashed border-[#781218] bg-[#f9ecec] text-center shadow-xs"
                          >
                            <span className="text-xl">🎄</span>
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#781218]">
                              Noel
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Respuesta de Santa */}
                      <div className="mt-5 whitespace-pre-line font-serif text-base leading-relaxed text-[#1c1917]">
                        {postalActual.respuesta}
                      </div>

                      {/* Nota con la carta original */}
                      <div className="mt-6 rounded-xl border border-[#d6c29d] bg-[#f5e9d2] p-3.5 text-sm text-[#3d352e]">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#0f3325]">
                          Tu carta enviada:
                        </p>
                        <p className="mt-1 italic text-[#2c251f]">
                          &ldquo;{postalActual.carta}&rdquo;
                        </p>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#bfa57a] bg-[#f6ebd4] p-6 text-center">
                    <div
                      className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#c89b3c] bg-[#0f3325] text-2xl shadow-xs"
                      aria-hidden="true"
                    >
                      📮
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#0f3325]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4a3f35]">
                      Escribe tu nombre, tu ciudad y tu mensaje en el formulario
                      de la izquierda. En cuanto los elfos la entreguen, Santa
                      te responderá en esta postal.
                    </p>
                  </div>
                )
              ) : (
                /* Pestaña: Cartas recientes */
                <div>
                  {cargandoRecientes && cartasRecientes.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#4a3f35]">
                      Abriendo el saco de correspondencia...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#bfa57a] bg-[#f6ebd4] p-6 text-center">
                      <p className="font-serif text-lg font-bold text-[#0f3325]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-[#4a3f35]">
                        Sé la primera persona en enviar una carta al Polo Norte.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#cbb48c] bg-[#fffaf0] p-4 shadow-xs transition hover:border-[#8a6116]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-[#0f3325]">
                                {item.nombre}{" "}
                                <span className="font-normal text-[#4a3f35]">
                                  desde {item.ciudad}
                                </span>
                              </p>
                              <p className="text-xs text-[#5c4e3e]">
                                {formatearFecha(item.fecha)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => verPostalDeHistorial(item)}
                              className="rounded-lg border border-[#c89b3c] bg-[#0f3325] px-3 py-1 text-xs font-semibold text-[#fbf3e2] transition hover:bg-[#781218]"
                            >
                              Ver postal
                            </button>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#2c251f]">
                            {item.carta}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
