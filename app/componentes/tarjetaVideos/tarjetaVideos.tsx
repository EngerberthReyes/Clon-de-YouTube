"use client";

import Link from "next/link";
import { useRef, useState, useEffect, useCallback } from "react";
import cssInicio from "../../styles/inicio.module.css";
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
  const [vistasDinamicas, setVistasDinamicas] = useState(0);
  const [estaSuscritoAlCanal, setEstaSuscritoAlCanal] = useState(false);

  const esLateral = variante === "lateral";

  const actualizarDatosDesdeLocal = useCallback(() => {
    const mapaVistas = JSON.parse(
      localStorage.getItem("registro_videos_vistos") || "{}",
    );
    setVistasDinamicas(mapaVistas[video.idParaVisitas] || 0);

    const mapaSubs = JSON.parse(
      localStorage.getItem("registro_suscripciones") || "{}",
    );
    setEstaSuscritoAlCanal(!!mapaSubs[video.canal]);
  }, [video.idParaVisitas, video.canal]);

  useEffect(() => {
    actualizarDatosDesdeLocal();
    window.addEventListener("storage", actualizarDatosDesdeLocal);
    return () =>
      window.removeEventListener("storage", actualizarDatosDesdeLocal);
  }, [actualizarDatosDesdeLocal]);

  const formatearTiempo = (segundos: number) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    const secs = Math.floor(segundos % 60);

    if (horas > 0) {
      return `${horas.toString().padStart(2, "0")}:${minutos.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutos.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const actualizarCronometro = () => {
    if (!videoRef.current || !hoverRef.current || videoFinalizado) return;
    const rest = videoRef.current.duration - videoRef.current.currentTime;
    setTiempoRestante(formatearTiempo(rest > 0 ? rest : 0));
    rafRef.current = requestAnimationFrame(actualizarCronometro);
  };

  const reiniciarVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0.5;
      videoRef.current.pause();
      videoRef.current.controls = false;
      setVideoFinalizado(false);
      setTiempoRestante("");
      setHoverActivo(false);
      hoverRef.current = false;
    }
  };

  const alEntrarMouse = async () => {
    const el = videoRef.current;
    if (!el) return;
    hoverRef.current = true;
    setHoverActivo(true);
    setVideoFinalizado(false);
    try {
      await el.play();
      if (!esLateral) {
        el.controls = true;
      }
      el.currentTime = 0;
      rafRef.current = requestAnimationFrame(actualizarCronometro);
    } catch {}
  };

  const alSalirMouse = () => {
    hoverRef.current = false;
    setHoverActivo(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.controls = false;
      videoRef.current.currentTime = 0.5;
    }
    setTiempoRestante("");
  };

  const irArriba = () => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  };

  const urlVideo = `/watch/${video.id.replace(/\.[^/.]+$/, "")}`;

  return (
    <section
      className={`${!esLateral ? cssInicio.tarjetaVideo : ""} ${esLateral ? cssInicio.tarjetaLateral : ""}`}
      onMouseEnter={alEntrarMouse}
      onMouseLeave={alSalirMouse}
    >
      <Link
        onClick={(e) => (!esLateral ? "" : irArriba)}
        className={
          !esLateral ? cssInicio.overlayVideo : cssInicio.overlayVideoMostrar
        }
        href={urlVideo}
        aria-label={`Ver ${video.titulo}`}
      />
      <section className={cssInicio.contenedorImagen}>
        <video
          ref={videoRef}
          src={`${video.src}#t=0.5`}
          className={cssInicio.imagen}
          muted
          playsInline
          onEnded={reiniciarVideo}
        />

        <section
          className={
            hoverActivo && !videoFinalizado
              ? cssInicio.temporizadorReversa
              : cssInicio.duracionFija
          }
        >
          {hoverActivo && !videoFinalizado
            ? tiempoRestante || video.tiempo
            : video.tiempo}
        </section>
      </section>

      <section className={cssInicio.info}>
        {!esLateral && (
          <Image
            src={video?.srcAvatar || "/imagenes/ImagenPorDefecto.webp"}
            alt="Avatar"
            width={36}
            height={36}
            className={cssInicio.avatar}
            unoptimized
          />
        )}

        <section className={cssInicio.textos}>
          <Link
            href={urlVideo}
            className={cssInicio.enlaceTitulo}
            title={video.titulo}
          >
            <h3 className={cssInicio.titulo}>{video.titulo}</h3>
          </Link>
          <p className={cssInicio.canal} title={video.canal}>
            {video.canal}
            {estaSuscritoAlCanal && <span> • Suscrito</span>}
          </p>
          <p className={cssInicio.metadatos}>
            {vistasDinamicas} vistas • {video.tiempoSubida}
          </p>
        </section>
      </section>
    </section>
  );
};

export default TarjetasVideos;
