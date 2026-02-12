"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import cssInicio from "../../styles/inicio.module.css";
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

const TarjetasVideos = ({
  video,
  variante = "inicio",
}: {
  video: Video;
  variante?: "inicio" | "lateral";
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hoverRef = useRef(false);

  const [tiempoRestante, setTiempoRestante] = useState("");
  const [hoverActivo, setHoverActivo] = useState(false);
  const [videoFinalizado, setVideoFinalizado] = useState(false);

  const esLateral = variante === "lateral";

  const formatearTiempo = (segundosTotales: number) => {
    if (!Number.isFinite(segundosTotales) || segundosTotales < 0)
      return "00:00";

    const horas = Math.floor(segundosTotales / 3600);
    const minutos = Math.floor((segundosTotales % 3600) / 60);
    const segundos = Math.floor(segundosTotales % 60);

    const mm = minutos.toString().padStart(2, "0");
    const ss = segundos.toString().padStart(2, "0");

    return horas > 0
      ? `${horas.toString().padStart(2, "0")}:${mm}:${ss}`
      : `${mm}:${ss}`;
  };

  const detenerRAF = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const actualizarReloj = () => {
    const videoEl = videoRef.current;

    if (!videoEl || !hoverRef.current || videoFinalizado) {
      detenerRAF();
      return;
    }

    const restante = videoEl.duration - videoEl.currentTime;
    setTiempoRestante(formatearTiempo(restante > 0 ? restante : 0));

    rafRef.current = requestAnimationFrame(actualizarReloj);
  };

  useEffect(() => {
    return () => detenerRAF();
  }, []);

  const esperarMetadata = (videoEl: HTMLVideoElement) => {
    if (videoEl.readyState >= 1) return Promise.resolve();

    return new Promise<void>((resolve) => {
      const manejador = () => {
        videoEl.removeEventListener("loadedmetadata", manejador);
        resolve();
      };
      videoEl.addEventListener("loadedmetadata", manejador);
    });
  };

  const alEntrarMouse = async () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    hoverRef.current = true;
    videoEl.controls = !esLateral;
    setHoverActivo(true);
    setVideoFinalizado(false);

    await esperarMetadata(videoEl);

    try {
      await videoEl.play();
    } catch {
      // Autoplay bloqueado
    }

    rafRef.current = requestAnimationFrame(actualizarReloj);
  };

  const resetearVideo = async () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    detenerRAF();
    videoEl.pause();

    await esperarMetadata(videoEl);
    videoEl.currentTime = 0.5;
    videoEl.controls = false;
  };

  const alSalirMouse = () => {
    hoverRef.current = false;
    setHoverActivo(false);
    setVideoFinalizado(false);
    setTiempoRestante("");
    resetearVideo();
  };

  const alTerminarVideo = () => {
    setVideoFinalizado(true);
    resetearVideo();
  };

  const urlVideo = `/watch/${video.id.replace(/\.[^/.]+$/, "")}`;

  return (
    <section
      className={`${cssInicio.tarjetaVideo} ${
        esLateral ? cssInicio.tarjetaLateral : ""
      }`}
      onMouseEnter={alEntrarMouse}
      onMouseLeave={alSalirMouse}
    >
      <Link href={urlVideo} className={cssInicio.contenedorImagen}>
        <video
          ref={videoRef}
          src={`${video.src}#t=0.5`}
          className={cssInicio.imagen}
          muted
          onEnded={alTerminarVideo}
        />

        {hoverActivo && !videoFinalizado ? (
          <section className={cssInicio.temporizadorReversa}>
            {tiempoRestante || video.tiempo}
          </section>
        ) : (
          <section className={cssInicio.duracionFija}>{video.tiempo}</section>
        )}
      </Link>
      <section
        className={`${cssInicio.info} ${
          esLateral ? cssInicio.infoLateral : ""
        }`}
      >
        {!esLateral && (
          <Image
            src={video?.srcAvatar}
            alt="Avatar"
            width={1}
            height={1}
            className={cssInicio.avatar}
          />
        )}

        <section className={cssInicio.textos}>
          <Link href={urlVideo} className={cssInicio.enlaceTitulo}>
            <h3 className={cssInicio.titulo}>{video.titulo}</h3>
          </Link>

          <p className={cssInicio.canal}>{video.canal}</p>

          <Link href={urlVideo} className={cssInicio.enlaceMetadatos}>
            <p className={cssInicio.metadatos}>
              {video.vistas} • {video.tiempoSubida}
            </p>
          </Link>
        </section>
      </section>
    </section>
  );
};

export default TarjetasVideos;
