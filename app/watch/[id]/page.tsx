"use client";

import { useEffect, useState, useRef, use } from "react";
import { io } from "socket.io-client";
import cssWatch from "../../styles/watch.module.css";
import TarjetasVideos from "../../componentes/tarjetaVideos/tarjetaVideos";
import Reproductor from "../../componentes/reproductor/reproductor";
import Image from "next/image";

interface Video {
  id: string;
  src: string;
  titulo: string;
  vistas: string;
  canal: string;
  tiempoSubida: string;
  tiempo: string;
  srcAvatar: string;
}

const VerVideo = ({ params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = use(params);
  const videoIdUrl = decodeURIComponent(resolvedParams.id);

  const [videosSugeridos, setVideosSugeridos] = useState<Video[]>([]);
  const [cargandoInicial, setCargandoInicial] = useState(true);
  const referenciaSocket = useRef<any>(null);

  useEffect(() => {
    const conectarSocket = async () => {
      await fetch("/api/socket");
      if (!referenciaSocket.current) {
        referenciaSocket.current = io({ path: "/api/socket/io" });
        referenciaSocket.current.on("lista-videos", (datos: Video[]) => {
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

  const videoActual = videosSugeridos.find(
    (v) => v.id.replace(/\.[^/.]+$/, "") === videoIdUrl,
  );

  const srcFinal = cargandoInicial
    ? undefined
    : videoActual
      ? videoActual.src
      : null;

  const indexActual = videosSugeridos.findIndex(
    (v) => v.id.replace(/\.[^/.]+$/, "") === videoIdUrl,
  );
  const siguienteVideo = videosSugeridos[indexActual + 1] || videosSugeridos[0];

  useEffect(() => {
    const tituloLimpio =
      videoActual?.titulo ||
      videoIdUrl.replaceAll("-", " ").replaceAll("_", " ");
    document.title = `${tituloLimpio} - Video Player`;
  }, [videoActual, videoIdUrl]);

  const mostrarCanalInexistente = !cargandoInicial && !videoActual;

  return (
    <main className={cssWatch.partePrincipalVideo}>
      <section className={cssWatch.video}>
        <section className={cssWatch.columnaPrincipal}>
          <section className={cssWatch.contenedorReproductor}>
            <Reproductor
              src={srcFinal}
              siguienteId={siguienteVideo?.id.replace(/\.[^/.]+$/, "")}
              className={cssWatch.reproductor}
            />
          </section>
          <h1 className={cssWatch.titulo}>
            {videoActual?.titulo ||
              videoIdUrl.replaceAll("-", " ").replaceAll("_", " ")}
          </h1>

          <section className={cssWatch.infoCanal}>
            <section className={cssWatch.contenedorAvatar}>
              <Image
                src={
                  mostrarCanalInexistente
                    ? "/imagenes/error-canal.png"
                    : videoActual?.srcAvatar || "/imagenes/default.png"
                }
                alt="Avatar del Canal"
                width={48}
                height={48}
                className={cssWatch.avatarGrande}
                unoptimized
              />
            </section>
            <section className={cssWatch.detallesCanal}>
              <p className={cssWatch.nombreCanal}>
                {cargandoInicial
                  ? "Cargando..."
                  : videoActual?.canal || "Canal No Encontrado"}
              </p>
              <p className={cssWatch.subs}>
                {mostrarCanalInexistente
                  ? "0 Suscriptores"
                  : "1.2 M Suscriptores"}
              </p>
            </section>
            <button
              className={cssWatch.btnSuscribir}
              disabled={mostrarCanalInexistente}
              style={{ opacity: mostrarCanalInexistente ? 0.5 : 1 }}
            >
              Suscribirse
            </button>
          </section>
        </section>

        <aside className={cssWatch.columnaLateral}>
          <section className={cssWatch.listaSugeridos}>
            {videosSugeridos
              .filter((v) => v.id.replace(/\.[^/.]+$/, "") !== videoIdUrl)
              .map((video) => (
                <TarjetasVideos
                  key={video.id}
                  video={{ ...video, id: video.id.replace(/\.[^/.]+$/, "") }}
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
