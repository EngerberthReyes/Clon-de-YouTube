"use client";

import TarjetasVideos from "./componentes/tarjetaVideos/tarjetaVideos";
import cssInicio from "./styles/inicio.module.css";
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

let socket: any;

const Inicio = () => {
  const [videos, setVideos] = useState<any[]>([]);
  const [conectado, setConectado] = useState(false);
  const referenciaSocket = useRef<any>(null);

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
