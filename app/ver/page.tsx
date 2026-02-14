"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { io } from "socket.io-client";
import cssWatch from "../styles/ver.module.css";
import TarjetasVideos from "../componentes/tarjetaVideos/tarjetaVideos";
import Reproductor from "../componentes/reproductor/reproductor";
import { useBusqueda } from "../contexto/contextoDeBusqueda";
import Image from "next/image";

interface Video {
  id: string;
  idParaVisitas: string;
  src: string;
  titulo: string;
  vistas: string;
  canal: string;
  tiempoSubida: string;
  fechaCreacion: string;
  tiempo: string;
  srcAvatar: string;
}

const calcularTiempoRelativo = (fechaString: string): string => {
  if (!fechaString || fechaString === "Fecha desconocida") return "";

  try {
    const [fechaPart, horaPart] = fechaString.split(", ");
    const [dia, mes, año] = fechaPart.split("/").map(Number);
    const [hora, min] = horaPart.split(":").map(Number);

    const fechaVideo = new Date(año, mes - 1, dia, hora, min);
    const ahora = new Date();
    const diferenciaEnSegundos = Math.floor(
      (ahora.getTime() - fechaVideo.getTime()) / 1000,
    );

    if (diferenciaEnSegundos < 60) return "Hace Unos Segundos";

    const minutos = Math.floor(diferenciaEnSegundos / 60);
    if (minutos < 60)
      return `Hace ${minutos} ${minutos === 1 ? "Minuto" : "Minutos"}`;

    const horas = Math.floor(minutos / 60);
    if (horas < 24) return `Hace ${horas} ${horas === 1 ? "Hora" : "Horas"}`;

    const dias = Math.floor(horas / 24);
    if (dias < 30) return `Hace ${dias} ${dias === 1 ? "Día" : "Días"}`;

    const meses = Math.floor(dias / 30);
    if (meses < 12) return `Hace ${meses} ${meses === 1 ? "Mes" : "Meses"}`;

    return `Hace ${Math.floor(meses / 12)} Años`;
  } catch (e) {
    return fechaString;
  }
};

const forzarInicioArriba = () => {
  if (typeof window === "undefined") return;
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};

const STORAGE_KEY = "registro_videos_vistos";

function reconciliarRegistro(videosActuales: Video[]) {
  const registroGuardado: Record<string, number> = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}",
  );
  const nuevoRegistro: Record<string, number> = {};
  for (const video of videosActuales) {
    const id = video.idParaVisitas;
    if (registroGuardado[id] !== undefined) {
      nuevoRegistro[id] = registroGuardado[id];
    } else {
      const inicial = parseInt(video.vistas.replace(/\D/g, "")) || 0;
      nuevoRegistro[id] = inicial;
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevoRegistro));
  window.dispatchEvent(new Event("storage"));
}

const VerVideo = () => {
  return (
    <Suspense fallback={""}>
      <VerVideoContenido />
    </Suspense>
  );
};

const VerVideoContenido = () => {
  useEffect(() => {
    forzarInicioArriba();
  }, []);

  const searchParams = useSearchParams();
  const videoIdUrl = searchParams?.get("video") || "";

  const [videosSugeridos, setVideosSugeridos] = useState<Video[]>([]);
  const [cargandoInicial, setCargandoInicial] = useState(true);
  const [vistasLocales, setVistasLocales] = useState(0);
  const [suscrito, setSuscrito] = useState(false);

  const referenciaSocket = useRef<any>(null);

  useEffect(() => {
    const conectarSocket = async () => {
      await fetch("/api/socket");
      if (!referenciaSocket.current) {
        const socket = io({ path: "/api/socket/io" });
        referenciaSocket.current = socket;
        socket.on("lista-videos", (datos: Video[]) => {
          setVideosSugeridos(datos);
          setCargandoInicial(false);
        });
      }
    };
    conectarSocket();
    return () => {
      if (referenciaSocket.current) {
        referenciaSocket.current.disconnect();
        referenciaSocket.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (videosSugeridos.length === 0) return;
    reconciliarRegistro(videosSugeridos);
  }, [videosSugeridos]);

  const videoActual = videosSugeridos.find(
    (v) => v.id.replace(/\.[^/.]+$/, "") === videoIdUrl,
  );

  useEffect(() => {
    if (!videoActual) return;
    document.title = `${videoActual.titulo} - Clon de YouTube`;
    reconciliarRegistro(videosSugeridos);
    const mapaVistas: Record<string, number> = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}",
    );
    const nuevasVistas = (mapaVistas[videoActual.idParaVisitas] || 0) + 1;
    mapaVistas[videoActual.idParaVisitas] = nuevasVistas;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapaVistas));
    setVistasLocales(nuevasVistas);
    window.dispatchEvent(new Event("storage"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [videoActual?.idParaVisitas]);

  useEffect(() => {
    if (!videoActual) return;
    const mapaSubs = JSON.parse(
      localStorage.getItem("registro_suscripciones") || "{}",
    );
    setSuscrito(!!mapaSubs[videoActual.canal]);
  }, [videoActual?.canal]);

  const manejarSuscripcion = () => {
    if (!videoActual) return;
    const mapa = JSON.parse(
      localStorage.getItem("registro_suscripciones") || "{}",
    );
    const nuevoEstado = !suscrito;
    if (nuevoEstado) mapa[videoActual.canal] = true;
    else delete mapa[videoActual.canal];
    localStorage.setItem("registro_suscripciones", JSON.stringify(mapa));
    setSuscrito(nuevoEstado);
    window.dispatchEvent(new Event("storage"));
  };

  const indexActual = videosSugeridos.findIndex(
    (v) => v.id.replace(/\.[^/.]+$/, "") === videoIdUrl,
  );
  const siguienteVideo = videosSugeridos[indexActual + 1] || videosSugeridos[0];

  const mostrarCanalInexistente = !cargandoInicial && !videoActual;

  const { termino } = useBusqueda();

  const videosFiltrados = videosSugeridos.filter((video) =>
    video.titulo.toLowerCase().includes(termino.toLowerCase()),
  );

  return (
    <main className={cssWatch.partePrincipalVideo}>
      <section className={cssWatch.video}>
        <section className={cssWatch.columnaPrincipal}>
          <section className={cssWatch.contenedorReproductor}>
            <Reproductor
              src={cargandoInicial ? undefined : videoActual?.src || null}
              siguienteId={siguienteVideo?.id.replace(/\.[^/.]+$/, "")}
              className={cssWatch.reproductor}
            />
          </section>

          <h1 className={cssWatch.titulo} title={videoActual?.titulo}>
            {cargandoInicial
              ? "Cargando..."
              : videoActual?.titulo || "Video No Encontrado"}
          </h1>

          <section className={cssWatch.infoCanal}>
            <section className={cssWatch.canalYVisitas}>
              <Image
                src={
                  videoActual?.srcAvatar || "/imagenes/ImagenPorDefecto.webp"
                }
                alt="Avatar"
                width={48}
                height={48}
                className={cssWatch.avatarGrande}
                unoptimized
              />
              <section className={cssWatch.detallesCanal}>
                <section className={cssWatch.detallesCanal}>
                  <p
                    className={cssWatch.nombreCanal}
                    title={videoActual?.canal}
                  >
                    {cargandoInicial ? (
                      "Cargando..."
                    ) : (
                      <>
                        {videoActual?.canal || "Canal No Encontrado"}
                        {suscrito && videoActual ? " • Suscrito" : ""}
                      </>
                    )}
                  </p>
                  <p className={cssWatch.vistas}>
                    {cargandoInicial
                      ? "Calculando..."
                      : videoActual && vistasLocales >= 0
                        ? `${vistasLocales?.toLocaleString() || ""} ${vistasLocales > 1 ? "Vistas" : "Vista"} • ${calcularTiempoRelativo(videoActual?.fechaCreacion || "")}`
                        : ""}
                  </p>
                  <p className={cssWatch.subs}>
                    {mostrarCanalInexistente
                      ? ""
                      : cargandoInicial
                        ? "Calculando Suscriptores..."
                        : suscrito
                          ? "1.200.001 Suscriptores"
                          : "1.2 Suscriptores"}
                  </p>
                </section>
              </section>
            </section>

            <button
              onClick={manejarSuscripcion}
              className={`${cssWatch.btnSuscribir} ${suscrito ? cssWatch.botonSuscrito : ""}`}
              disabled={!videoActual}
            >
              {suscrito ? "Suscrito" : "Suscribirse"}
            </button>
          </section>
        </section>

        <aside className={cssWatch.columnaLateral}>
          <section className={cssWatch.listaSugeridos}>
            {videosFiltrados
              // videosSugeridos para que no busque
              .filter((v) => v.id.replace(/\.[^/.]+$/, "") !== videoIdUrl)
              .map((video) => (
                <TarjetasVideos
                  key={video.idParaVisitas}
                  video={video}
                  variante="lateral"
                />
              ))}
          </section>
        </aside>
      </section>
    </main>
  );
};

export default VerVideo;
