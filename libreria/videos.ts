import path from "path";
import fs from "fs/promises";
import ffmpeg from "fluent-ffmpeg";
import { promisify } from "util";

const ffprobeAsync = promisify(ffmpeg.ffprobe);

const extVideos = [".mp4", ".webm", ".mov", ".mkv"];
const extImagenes = [".jpg", ".jpeg", ".png", ".webp"];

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

    const indiceReal = listaVideos.findIndex(
      (f) => f.replace(/\.[^/.]+$/, "") === decodeURIComponent(id),
    );

    const archivoReal = listaVideos[indiceReal];

    if (!archivoReal) throw new Error("Archivo no encontrado");

    const rutaAbsoluta = path.join(directorioVideos, archivoReal);
    const duracion = await obtenerDuracion(rutaAbsoluta);

    return {
      id: archivoReal,
      idParaVisitas: indiceReal.toString(), // <--- Atributo añadido aquí
      src: `/videos/${encodeURIComponent(archivoReal)}`,
      titulo: limpiarTitulo(archivoReal),
      tiempo: duracion,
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
      canal: "Este canal no existe",
    };
  }
};

export const obtenerVideos = async () => {
  const directorioVideos = path.join(process.cwd(), "public", "videos");
  const directorioImagenes = path.join(process.cwd(), "public", "imagenes");

  try {
    await fs.mkdir(directorioVideos, { recursive: true });
    await fs.mkdir(directorioImagenes, { recursive: true });

    const todosLosArchivos = await fs.readdir(directorioVideos);
    const todasLasImagenes = await fs.readdir(directorioImagenes);

    const listaVideos = todosLosArchivos.filter((f) =>
      extVideos.includes(path.extname(f).toLowerCase()),
    );
    const listaImagenes = todasLasImagenes.filter((f) =>
      extImagenes.includes(path.extname(f).toLowerCase()),
    );

    return Promise.all(
      listaVideos.map(async (archivo, indice) => {
        const rutaVideo = path.join(directorioVideos, archivo);
        const duracion = await obtenerDuracion(rutaVideo);

        return {
          id: archivo,
          idParaVisitas: indice.toString(),
          src: `/videos/${encodeURIComponent(archivo)}`,
          titulo: limpiarTitulo(archivo),
          vistas: "0 vistas",
          canal: "Mi Canal",
          tiempoSubida: "Recién subido",
          tiempo: duracion,
          srcAvatar:
            listaImagenes.length > 0
              ? `/imagenes/${encodeURIComponent(listaImagenes[indice % listaImagenes.length])}`
              : "/imagenes/default.png",
        };
      }),
    );
  } catch (error) {
    console.error("Error crítico en obtenerVideos:", error);
    return [];
  }
};
