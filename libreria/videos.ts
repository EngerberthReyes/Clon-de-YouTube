import path from "path";
import fs from "fs/promises";
import ffmpeg from "fluent-ffmpeg";
import { promisify } from "util";

const ffprobeAsync = promisify(ffmpeg.ffprobe);

const extVideos = [".mp4", ".webm", ".mov", ".mkv"];
const extImagenes = [".jpg", ".jpeg", ".png", ".webp"];

interface VideoMetadata {
  vistas: number;
  fechaRegistro: string;
}

const RUTA_METADATOS = path.join(process.cwd(), "data", "metadata.json");

const gestionarMetadatos = async (id: string): Promise<VideoMetadata> => {
  let todosLosMetadatos: Record<string, VideoMetadata> = {};

  try {
    const data = await fs.readFile(RUTA_METADATOS, "utf-8");
    todosLosMetadatos = JSON.parse(data);
  } catch {}

  if (todosLosMetadatos[id]) {
    return todosLosMetadatos[id];
  }

  const nuevaFecha = new Date().toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const nuevosDatos: VideoMetadata = {
    vistas: 0,
    fechaRegistro: nuevaFecha,
  };

  todosLosMetadatos[id] = nuevosDatos;

  await fs.mkdir(path.dirname(RUTA_METADATOS), { recursive: true });
  await fs.writeFile(
    RUTA_METADATOS,
    JSON.stringify(todosLosMetadatos, null, 2),
  );

  return nuevosDatos;
};

function obtenerIdPersistente(nombreArchivo: string): string {
  return nombreArchivo.replace(/\.[^/.]+$/, "");
}

function limpiarTitulo(nombre: string) {
  return nombre
    .replace(/\.[^/.]+$/, "")
    .replaceAll("-", " ")
    .replaceAll("_", " ");
}

const obtenerDuracion = async (ruta: string) => {
  try {
    const metadata: any = await ffprobeAsync(ruta);
    const segundos = metadata.format.duration || 0;
    const min = Math.floor(segundos / 60)
      .toString()
      .padStart(2, "0");
    const seg = Math.floor(segundos % 60)
      .toString()
      .padStart(2, "0");
    return `${min}:${seg}`;
  } catch {
    return "00:00";
  }
};

export const obtenerVideoPorId = async (id: string) => {
  const directorioVideos = path.join(process.cwd(), "public", "videos");
  const directorioImagenes = path.join(process.cwd(), "public", "imagenes");

  try {
    const archivos = await fs.readdir(directorioVideos);
    const imagenes = await fs.readdir(directorioImagenes);

    const listaVideos = archivos.filter((f) =>
      extVideos.includes(path.extname(f).toLowerCase()),
    );

    const archivoReal = listaVideos.find(
      (f) => f.replace(/\.[^/.]+$/, "") === decodeURIComponent(id),
    );

    if (!archivoReal) throw new Error("Archivo no encontrado");

    const rutaAbsoluta = path.join(directorioVideos, archivoReal);
    const duracion = await obtenerDuracion(rutaAbsoluta);

    const idParaMetadatos = obtenerIdPersistente(archivoReal);
    const meta = await gestionarMetadatos(idParaMetadatos);

    return {
      id: archivoReal,
      idParaVisitas: idParaMetadatos,
      src: `/videos/${encodeURIComponent(archivoReal)}`,
      titulo: limpiarTitulo(archivoReal),
      tiempo: duracion,
      fechaCreacion: meta.fechaRegistro,
      canal: "Mi Canal",
      srcAvatar:
        imagenes.length > 0
          ? `/imagenes/${encodeURIComponent(imagenes[0])}`
          : "/imagenes/default.png",
    };
  } catch (err) {
    return {
      id,
      idParaVisitas: "-1",
      src: null,
      titulo: "No encontrado",
      tiempo: "00:00",
      fechaCreacion: "",
      canal: "Este canal no existe",
    };
  }
};

export const obtenerVideos = async () => {
  const directorioVideos = path.join(process.cwd(), "public", "videos");
  const directorioImagenes = path.join(process.cwd(), "public", "imagenes");

  try {
    const todosLosArchivos = await fs.readdir(directorioVideos);
    const todasLasImagenes = await fs.readdir(directorioImagenes);

    const listaVideos = todosLosArchivos.filter((f) =>
      extVideos.includes(path.extname(f).toLowerCase()),
    );
    const listaImagenes = todasLasImagenes.filter((f) =>
      extImagenes.includes(path.extname(f).toLowerCase()),
    );

    const videosCompletos = await Promise.all(
      listaVideos.map(async (archivo, indice) => {
        const rutaVideo = path.join(directorioVideos, archivo);
        const duracion = await obtenerDuracion(rutaVideo);

        const idParaMetadatos = obtenerIdPersistente(archivo);
        const meta = await gestionarMetadatos(idParaMetadatos);

        return {
          id: archivo,
          idParaVisitas: idParaMetadatos,
          src: `/videos/${encodeURIComponent(archivo)}`,
          titulo: limpiarTitulo(archivo),
          vistas:
            meta.vistas < 1000
              ? `${meta.vistas} vistas`
              : `${(meta.vistas / 1000).toFixed(1)}k vistas`,
          canal: "Mi Canal",
          tiempo: duracion,
          fechaCreacion: meta.fechaRegistro,
          srcAvatar:
            listaImagenes.length > 0
              ? `/imagenes/${encodeURIComponent(listaImagenes[indice % listaImagenes.length])}`
              : "/imagenes/default.png",
        };
      }),
    );

    return videosCompletos;
  } catch (error) {
    console.error("Error al obtener videos:", error);
    return [];
  }
};
