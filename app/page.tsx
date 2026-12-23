"use client";

import TarjetasVideos from "./componentes/tarjetaVideos/tarjetaVideos";
import cssInicio from "./styles/inicio.module.css";
import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useBusqueda } from "./contexto/contextoDeBusqueda";

const forzarInicioArriba = () => {
  if (typeof window === "undefined") return;

  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};

const STORAGE_KEY = "registro_videos_vistos";

const reconciliarRegistro = (videosActuales: any[]) => {
  const registroGuardado: Record<string, number> = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}",
  );

  const nuevoRegistro: Record<string, number> = {};

  for (const video of videosActuales) {
    const id = video.idParaVisitas;

    if (registroGuardado[id] !== undefined) {
      nuevoRegistro[id] = registroGuardado[id];
    } else {
      const inicial =
        parseInt(String(video.vistas ?? "").replace(/\D/g, ""), 10) || 0;
      nuevoRegistro[id] = inicial;
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevoRegistro));
  window.dispatchEvent(new Event("storage"));
};

const Inicio = () => {
  const [videos, setVideos] = useState<any[]>([]);
  const [noHayVideos, setNoHayVideos] = useState(false);
  const { termino } = useBusqueda();
  const referenciaSocket = useRef<Socket | null>(null);

  useEffect(() => {
    forzarInicioArriba();
    let cancelado = false;

    const conectarSocket = async () => {
      try {
        await fetch("/api/socket");
        if (cancelado) return;

        if (!referenciaSocket.current) {
          referenciaSocket.current = io({ path: "/api/socket/io" });

          referenciaSocket.current.on("lista-videos", (datos: any[]) => {
            if (!cancelado) {
              setVideos(datos);
              setNoHayVideos(datos.length === 0);
            }
          });
        }
      } catch (error) {
        console.error("Error al inicializar Socket.IO:", error);
      }
    };

    conectarSocket();

    return () => {
      cancelado = true;
      if (referenciaSocket.current) {
        referenciaSocket.current.disconnect();
        referenciaSocket.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (videos.length === 0) return;
    reconciliarRegistro(videos);
  }, [videos]);

  const videosFiltrados = videos.filter((video) =>
    video.titulo?.toLowerCase().includes(termino.toLowerCase()),
  );

  if (noHayVideos) {
    return (
      <section className={cssInicio.cargandoYError}>
        <h1 className={cssInicio.textoAdvertencias}>
          No Hay Videos Disponibles.
        </h1>
      </section>
    );
  }

  if (videosFiltrados.length === 0 && videos.length > 0) {
    return (
      <section className={cssInicio.cargandoYError}>
        <h1 className={cssInicio.textoAdvertencias} title={termino}>
          No Se Encontraron Videos Para: {termino}
        </h1>
      </section>
    );
  }

  return (
    <main>
      <section className={cssInicio.flexVideos}>
        {videosFiltrados.map((video) => (
          <TarjetasVideos key={video.id} video={video} variante="inicio" />
        ))}
      </section>
    </main>
  );
};

export default Inicio;
