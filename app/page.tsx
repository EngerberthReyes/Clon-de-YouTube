"use client";

import TarjetasVideos from "./componentes/tarjetaVideos/tarjetaVideos";
import cssInicio from "./styles/inicio.module.css";
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

const forzarInicioArriba = () => {
  if (typeof window === "undefined") return;

  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};

const STORAGE_KEY = "registro_videos_vistos";

function reconciliarRegistro(videosActuales: any[]) {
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

const Inicio = () => {
  const [videos, setVideos] = useState<any[]>([]);
  const [conectado, setConectado] = useState(false);
  const referenciaSocket = useRef<any>(null);

  useEffect(() => {
    forzarInicioArriba();
  }, []);

  useEffect(() => {
    const conectarSocket = async () => {
      await fetch("/api/socket");

      if (!referenciaSocket.current) {
        referenciaSocket.current = io({
          path: "/api/socket/io",
        });

        referenciaSocket.current.on("connect", () => {
          setConectado(true);
        });

        referenciaSocket.current.on("lista-videos", (datos: any[]) => {
          setVideos(datos);
        });
      }
    };

    conectarSocket();

    return () => {
      if (referenciaSocket.current) referenciaSocket.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (videos.length === 0) return;
    reconciliarRegistro(videos);
  }, [videos]);

  return (
    <section>
      <main className={cssInicio.flexVideos}>
        {videos.map((video) => (
          <TarjetasVideos key={video.id} video={video} />
        ))}
      </main>
    </section>
  );
};

export default Inicio;
