"use client";

import { useEffect, useState, useRef, use } from "react";
import { io } from "socket.io-client";
import cssWatch from "../../styles/watch.module.css";
import TarjetasVideos from "../../componentes/tarjetaVideos/tarjetaVideos";
import Reproductor from "../../componentes/reproductor/reproductor";
import Image from "next/image";

interface Video {
  id: string;
  idParaVisitas: string;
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
  const [vistasLocales, setVistasLocales] = useState(0);
  const [suscrito, setSuscrito] = useState(false);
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

  useEffect(() => {
    const nombreLimpioURL = videoIdUrl.replace(/[-_]/g, " ");
    document.title = `${videoActual?.titulo || nombreLimpioURL} - Clon de YouTube`;

    if (videoActual) {
      const mapaSubs = JSON.parse(
        localStorage.getItem("registro_suscripciones") || "{}",
      );
      setSuscrito(!!mapaSubs[videoActual.canal]);

      const STORAGE_KEY = "registro_videos_vistos";
      const mapa = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      mapa[videoActual.idParaVisitas] =
        (mapa[videoActual.idParaVisitas] || 0) + 1;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mapa));
      setVistasLocales(mapa[videoActual.idParaVisitas]);
      window.dispatchEvent(new Event("storage"));
    }
  }, [videoActual, videoIdUrl]);

  const manejarSuscripcion = () => {
    if (!videoActual) return;
    const STORAGE_KEY = "registro_suscripciones";
    const mapa = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

    const nuevoEstado = !suscrito;
    if (nuevoEstado) {
      mapa[videoActual.canal] = true;
    } else {
      delete mapa[videoActual.canal];
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapa));
    setSuscrito(nuevoEstado);
    window.dispatchEvent(new Event("storage"));
  };

  const indexActual = videosSugeridos.findIndex(
    (v) => v.id.replace(/\.[^/.]+$/, "") === videoIdUrl,
  );
  const siguienteVideo = videosSugeridos[indexActual + 1] || videosSugeridos[0];

  useEffect(() => {
    if (videoActual && !cargandoInicial) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth",
      });
    }
  }, [videoActual]);

  const srcFinal = cargandoInicial
    ? undefined
    : videoActual
      ? videoActual.src
      : null;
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

          <h1 className={cssWatch.titulo} title={videoActual?.titulo}>
            {cargandoInicial
              ? "Cargando..."
              : videoActual?.titulo || videoIdUrl.replace(/[-_]/g, " ")}
          </h1>

          <section className={cssWatch.infoCanal}>
            <section className={cssWatch.canalYVisitas}>
              <section className={cssWatch.contenedorAvatar}>
                <Image
                  src={
                    (!mostrarCanalInexistente && videoActual?.srcAvatar) ||
                    "/imagenes/ImagenPorDefecto.webp"
                  }
                  alt="Avatar"
                  width={48}
                  height={48}
                  className={cssWatch.avatarGrande}
                  unoptimized
                />
              </section>

              <section className={cssWatch.detallesCanal}>
                <p className={cssWatch.nombreCanal} title={videoActual?.canal}>
                  {cargandoInicial
                    ? "Cargando..."
                    : videoActual?.canal || "Canal No Encontrado"}
                </p>
                <p className={cssWatch.vistas}>
                  {cargandoInicial
                    ? "Calculando..."
                    : `${vistasLocales} vistas • ${videoActual?.tiempoSubida || "Inexistente"}`}
                </p>
                <p className={cssWatch.subs}>
                  {mostrarCanalInexistente
                    ? "0 Suscriptores"
                    : suscrito
                      ? "1,200,001 Suscriptores"
                      : "1.2 M Suscriptores"}
                </p>
              </section>
            </section>

            <button
              onClick={manejarSuscripcion}
              className={`${cssWatch.btnSuscribir} ${suscrito ? cssWatch.botonSuscrito : ""}`}
              disabled={mostrarCanalInexistente}
            >
              {suscrito ? "Suscrito" : "Suscribirse"}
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
