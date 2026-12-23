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
  fechaCreacion: string;
  srcAvatar: string;
}

interface Props {
  video: Video;
  variante?: "inicio" | "lateral";
}

const forzarInicioArriba = () => {
  if (typeof window === "undefined") return;
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};

const calcularTiempoRelativo = (fechaString: string): string => {
  if (!fechaString || fechaString === "Fecha desconocida") return "Reciente";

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

const formatearSegundos = (segundosTotales: number): string => {
  const limpio = Math.max(0, Math.floor(segundosTotales));
  const horas = Math.floor(limpio / 3600);
  const minutos = Math.floor((limpio % 3600) / 60);
  const segundos = limpio % 60;

  if (horas > 0) {
    return `${horas.toString().padStart(2, "0")}:${minutos
      .toString()
      .padStart(2, "0")}:${segundos.toString().padStart(2, "0")}`;
  }
  return `${minutos.toString().padStart(2, "0")}:${segundos
    .toString()
    .padStart(2, "0")}`;
};

const TarjetasVideos = ({ video, variante = "inicio" }: Props) => {
  useEffect(() => {
    forzarInicioArriba();
  }, []);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hoverRef = useRef(false);
  const [tiempoRestante, setTiempoRestante] = useState("");
  const [hoverActivo, setHoverActivo] = useState(false);
  const [vistasDinamicas, setVistasDinamicas] = useState(0);
  const [estaSuscritoAlCanal, setEstaSuscritoAlCanal] = useState(false);

  const esLateral = variante === "lateral";
  const urlVideo = `/visualizar?video=${video.id.replace(/\.[^/.]+$/, "")}`;
  console.log(video);
  const duracionFija = video.tiempo || "00:00";

  const sincronizarDatos = useCallback(() => {
    const mapaVistas = JSON.parse(
      localStorage.getItem("registro_videos_vistos") || "{}",
    );

    if (mapaVistas[video.idParaVisitas] !== undefined) {
      setVistasDinamicas(mapaVistas[video.idParaVisitas]);
    } else {
      const inicial = parseInt(video.vistas.replace(/\D/g, "")) || 0;
      setVistasDinamicas(inicial);
    }

    const mapaSubs = JSON.parse(
      localStorage.getItem("registro_suscripciones") || "{}",
    );
    setEstaSuscritoAlCanal(!!mapaSubs[video.canal]);
  }, [video.idParaVisitas, video.canal, video.vistas]);

  useEffect(() => {
    sincronizarDatos();
    window.addEventListener("storage", sincronizarDatos);
    return () => {
      window.removeEventListener("storage", sincronizarDatos);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [sincronizarDatos]);

  const actualizarTiempoRestante = () => {
    const vid = videoRef.current;
    if (!hoverRef.current || !vid) return;

    if (Number.isFinite(vid.duration) && vid.duration > 0) {
      const rest = vid.duration - vid.currentTime;
      setTiempoRestante(formatearSegundos(rest));
    }
  };

  const alEntrarMouse = async () => {
    const el = videoRef.current;
    if (!el) return;

    hoverRef.current = true;
    setHoverActivo(true);
    setTiempoRestante(duracionFija);

    try {
      el.currentTime = 0;
      await el.play();
      if (!esLateral) el.controls = true;

      const loop = () => {
        if (!hoverRef.current || !videoRef.current) return;
        actualizarTiempoRestante();
        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {}
  };

  const reiniciarVideo = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (videoRef.current) {
      videoRef.current.currentTime = 0.5;
      videoRef.current.pause();
      videoRef.current.controls = false;
    }
    setTiempoRestante("");
    setHoverActivo(false);
    hoverRef.current = false;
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

  return (
    <section
      className={`${!esLateral ? cssInicio.tarjetaVideo : ""} ${
        esLateral ? cssInicio.tarjetaLateral : ""
      }`}
      onMouseEnter={alEntrarMouse}
      onMouseLeave={alSalirMouse}
    >
      <Link
        href={urlVideo}
        className={
          !esLateral ? cssInicio.overlayVideo : cssInicio.overlayVideoMostrar
        }
      />
      <section className={cssInicio.contenedorImagen}>
        <video
          ref={videoRef}
          src={`${video.src}#t=0.5`}
          className={cssInicio.imagen}
          onEnded={reiniciarVideo}
          onLoadedMetadata={actualizarTiempoRestante}
          onTimeUpdate={actualizarTiempoRestante}
          preload="metadata"
          muted
          playsInline
        />
        <section
          className={
            hoverActivo ? cssInicio.temporizadorReversa : cssInicio.duracionFija
          }
        >
          {hoverActivo ? tiempoRestante || duracionFija : duracionFija}
        </section>
      </section>
      <section className={cssInicio.info}>
        {!esLateral && (
          <Image
            src={video?.srcAvatar || "/imagenes/ImagenPorDefecto.webp"}
            alt="Avatar"
            width={36}
            height={36}
            style={{ objectFit: "cover" }}
            className={cssInicio.avatar}
            unoptimized
          />
        )}
        <section className={cssInicio.textos}>
          <Link
            className={cssInicio.titulo}
            title={video.titulo}
            href={urlVideo}
          >
            {video.titulo}
          </Link>
          <p className={cssInicio.canal}>
            {video.canal}{" "}
            {estaSuscritoAlCanal && (
              <span className={cssInicio.tagSuscrito}> • Suscrito</span>
            )}
          </p>
          <p className={cssInicio.metadatos}>
            {vistasDinamicas >= 0 &&
              `${vistasDinamicas.toLocaleString()} ${
                vistasDinamicas === 1 ? "Vista" : "Vistas"
              } • ${calcularTiempoRelativo(video?.fechaCreacion || "")}`}
          </p>
        </section>
      </section>
    </section>
  );
};

export default TarjetasVideos;
