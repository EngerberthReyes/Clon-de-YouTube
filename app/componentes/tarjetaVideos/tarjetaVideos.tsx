"use client";

import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import cssInicio from "../../styles/inicio.module.css";

interface Video {
  id: string;
  src: string;
  titulo: string;
  vistas: string;
  canal: string;
  tiempoSubida: string;
  tiempo: string;
}

const TarjetasVideos = ({
  video,
  variante = "inicio",
}: {
  video: Video;
  variante?: "inicio" | "lateral";
}) => {
  const referenciaVideo = useRef<HTMLVideoElement>(null);
  const [tiempoRestante, setTiempoRestante] = useState("");
  const [hoverActivo, setHoverActivo] = useState(false);
  const [videoFinalizado, setVideoFinalizado] = useState(false);

  const esLateral = variante === "lateral";

  const formatearTiempo = (segundosTotales: number) => {
    if (isNaN(segundosTotales) || segundosTotales < 0) return "00:00";
    const horas = Math.floor(segundosTotales / 3600);
    const minutos = Math.floor((segundosTotales % 3600) / 60);
    const segundos = Math.floor(segundosTotales % 60);

    const mm = minutos.toString().padStart(2, "0");
    const ss = segundos.toString().padStart(2, "0");

    if (horas > 0) {
      const hh = horas.toString().padStart(2, "0");
      return `${hh}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  };

  useEffect(() => {
    let idFotograma: number;
    const actualizarReloj = () => {
      if (referenciaVideo.current && hoverActivo && !videoFinalizado) {
        const restante =
          referenciaVideo.current.duration -
          referenciaVideo.current.currentTime;
        setTiempoRestante(formatearTiempo(restante > 0 ? restante : 0));
        idFotograma = requestAnimationFrame(actualizarReloj);
      }
    };
    if (hoverActivo && !videoFinalizado) {
      idFotograma = requestAnimationFrame(actualizarReloj);
    }
    return () => cancelAnimationFrame(idFotograma);
  }, [hoverActivo, videoFinalizado]);

  const alEntrarMouse = () => {
    setVideoFinalizado(false);
    setHoverActivo(true);
    referenciaVideo.current?.play().catch(() => {});
  };

  const alSalirMouse = () => {
    setHoverActivo(false);
    setVideoFinalizado(false);
    setTiempoRestante("");
    if (referenciaVideo.current) {
      referenciaVideo.current.pause();
      referenciaVideo.current.currentTime = 0.5;
    }
  };

  const alTerminarVideo = () => {
    setVideoFinalizado(true);
    if (referenciaVideo.current) {
      referenciaVideo.current.pause();
      referenciaVideo.current.currentTime = 0.5;
    }
  };

  const urlVideo = `/watch/${video.id}`;

  return (
    <section
      className={`${cssInicio.tarjetaVideo} ${esLateral ? cssInicio.tarjetaLateral : ""}`}
      onMouseEnter={alEntrarMouse}
      onMouseLeave={alSalirMouse}
    >
      <Link href={urlVideo} className={cssInicio.contenedorImagen}>
        <video
          ref={referenciaVideo}
          src={`${video.src}#t=0.5`}
          className={cssInicio.imagen}
          muted
          playsInline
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
        className={`${cssInicio.info} ${esLateral ? cssInicio.infoLateral : ""}`}
      >
        {!esLateral && <section className={cssInicio.avatar} />}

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
