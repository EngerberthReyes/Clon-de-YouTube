import path from "path";
import fs from "fs/promises";
import ffmpeg from "fluent-ffmpeg";
import { promisify } from "util";

const ffprobeAsync = promisify(ffmpeg.ffprobe);
const EXTENSIONES = [".mp4", ".webm", ".mov", ".mkv"];

function esVideo(nombre: string) {
  return EXTENSIONES.includes(path.extname(nombre).toLowerCase());
}

export async function obtenerVideos() {
  const directorio = path.join(process.cwd(), "public", "videos");

  try {
    // 1. Verificar si la carpeta existe. Si no, la crea para evitar errores.
    try {
      await fs.access(directorio);
    } catch {
      await fs.mkdir(directorio, { recursive: true });
      return [];
    }

    const archivos = await fs.readdir(directorio);
    const listaFiltrada = archivos.filter(esVideo);

    return Promise.all(
      listaFiltrada.map(async (archivo) => {
        const ruta = path.join(directorio, archivo);
        let duracion = "00:00";

        try {
          // Intenta obtener duración, si falla (por no tener ffmpeg), sigue adelante
          const metadata: any = await ffprobeAsync(ruta);
          const segundos = metadata.format.duration || 0;
          const min = Math.floor(segundos / 60)
            .toString()
            .padStart(2, "0");
          const seg = Math.floor(segundos % 60)
            .toString()
            .padStart(2, "0");
          duracion = `${min}:${seg}`;
        } catch (err) {
          // Error silencioso para que el servidor NO de "Server Error"
          duracion = "00:00";
        }

        return {
          id: archivo,
          src: `/videos/${archivo}`,
          titulo: archivo
            .replace(/\.[^/.]+$/, "")
            .replaceAll("-", " ")
            .replaceAll("_", " "),
          vistas: "0 vistas",
          canal: "Mi Canal",
          tiempoSubida: "Recién subido",
          tiempo: duracion,
        };
      }),
    );
  } catch (error) {
    console.error("Error crítico en obtenerVideos:", error);
    return [];
  }
}
