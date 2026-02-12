"use client";

import { useEffect, useState, useRef, use } from "react";
import { io } from "socket.io-client";
import cssWatch from "../../styles/watch.module.css";
import TarjetasVideos from "../../componentes/tarjetaVideos/tarjetaVideos";
import Reproductor from "../../componentes/reproductor/reproductor";

const VerVideo = ({ params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = use(params);
  const videoId = decodeURIComponent(resolvedParams.id);
  const videoSrc = `/videos/${videoId}`;

  const nombreVideo = videoId
    .replace(/\.[^/.]+$/, "")
    .replaceAll("-", " ")
    .replaceAll("_", " ");

  const [videosSugeridos, setVideosSugeridos] = useState<any[]>([]);
  const [conectado, setConectado] = useState(false);
  const referenciaSocket = useRef<any>(null);

  useEffect(() => {
    document.title = `${nombreVideo} - Clon de YouTube`;
    return () => {
      document.title = "Clon de YouTube";
    };
  }, [nombreVideo]);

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
          setVideosSugeridos(datos);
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

  const indexActual = videosSugeridos.findIndex((v) => v.id === videoId);
  const siguienteVideo = videosSugeridos[indexActual + 1] || videosSugeridos[0];

  return (
    <main className={cssWatch.partePrincipalVideo}>
      <section className={cssWatch.video}>
        <section className={cssWatch.columnaPrincipal}>
          <section className={cssWatch.contenedorReproductor}>
            <Reproductor
              src={videoSrc}
              siguienteId={siguienteVideo?.id}
              className={cssWatch.reproductor}
            />
          </section>

          <h1 className={cssWatch.titulo}>{nombreVideo}</h1>

          <section className={cssWatch.infoCanal}>
            <section className={cssWatch.avatarGrande} />
            <section className={cssWatch.detallesCanal}>
              <p className={cssWatch.nombreCanal}>Mi Canal</p>
              <p className={cssWatch.subs}>1.2 M Suscriptores</p>
            </section>
            <button className={cssWatch.btnSuscribir}>Suscribirse</button>
          </section>
        </section>

        <aside className={cssWatch.columnaLateral}>
          <section className={cssWatch.listaSugeridos}>
            {videosSugeridos
              .filter((v) => v.id !== videoId)
              .map((video) => (
                <TarjetasVideos
                  key={video.id}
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
