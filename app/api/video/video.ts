import path from "path";
import fs from "fs/promises";
import ffmpeg from "fluent-ffmpeg";
import { promisify } from "util";

const ffprobeAsync = promisify(ffmpeg.ffprobe);

const EXTENSIONES = [".mp4", ".webm", ".mov", ".mkv"];

function esVideo(nombre: string) {
  return EXTENSIONES.includes(path.extname(nombre).toLowerCase());
}

function formatearDuracion(segundosTotales: number) {
  if (!segundosTotales) return "00:00";

  const horas = Math.floor(segundosTotales / 3600);
  const minutos = Math.floor((segundosTotales % 3600) / 60);
  const segundos = Math.floor(segundosTotales % 60);

  const mm = minutos.toString().padStart(2, "0");
  const ss = segundos.toString().padStart(2, "0");

  return horas > 0
    ? `${horas.toString().padStart(2, "0")}:${mm}:${ss}`
    : `${mm}:${ss}`;
}

// Tipo para el resultado de ffprobe
interface FFProbeFormat {
  format: {
    duration?: number;
    [key: string]: any;
  };
}

export async function obtenerVideos() {
  const directorio = path.join(process.cwd(), "public", "videos");
  const archivos = await fs.readdir(directorio);

  const videos = archivos.filter(esVideo);

  return Promise.all(
    videos.map(async (archivo) => {
      const ruta = path.join(directorio, archivo);

      let duracion = "00:00";

      try {
        // 👇 tipamos metadata para que TypeScript sepa que tiene .format.duration
        const metadata = (await ffprobeAsync(ruta)) as FFProbeFormat;
        duracion = formatearDuracion(metadata.format.duration ?? 0);
      } catch (err) {
        console.warn(`No se pudo obtener duración de ${archivo}:`, err);
      }

      return {
        id: archivo,
        src: `/videos/${archivo}`,
        titulo: archivo.replace(/\.[^/.]+$/, ""),
        vistas: "0 vistas",
        canal: "Mi Canal",
        tiempoSubida: "Recién subido",
        tiempo: duracion,
      };
    }),
  );
}
