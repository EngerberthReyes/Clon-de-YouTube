import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import ffmpeg from "fluent-ffmpeg";
import { promisify } from "util";

// Convertimos ffprobe a promesa para usar async/await
const obtenerMetadatos = promisify(ffmpeg.ffprobe);

export async function GET() {
  try {
    const directorioVideos = path.join(process.cwd(), "public", "videos");
    const archivos = await fs.readdir(directorioVideos);

    const listaVideos = await Promise.all(
      archivos.map(async (archivo) => {
        const rutaArchivo = path.join(directorioVideos, archivo);
        const nombreSinExt = archivo.replace(/\.[^/.]+$/, "");

        let duracionFormateada = "00:00";

        try {
          const metadatos = await obtenerMetadatos(rutaArchivo);
          const segundosTotales = metadatos.format.duration || 0;

          // Formatear segundos a HH:MM:SS o MM:SS
          const fecha = new Date(0);
          fecha.setSeconds(Math.round(segundosTotales));

          duracionFormateada =
            segundosTotales >= 3600
              ? fecha.toISOString().substring(11, 19)
              : fecha.toISOString().substring(14, 19);
        } catch (err) {
          console.error(`Error leyendo metadatos de ${archivo}:`, err);
        }

        return {
          id: archivo,
          src: `/videos/${archivo}`,
          titulo: nombreSinExt,
          vistas: "0 vistas",
          canal: "Mi Canal",
          tiempoSubida: "Muchos Años Atras",
          tiempo: duracionFormateada,
        };
      }),
    );

    return NextResponse.json(listaVideos);
  } catch (error) {
    return NextResponse.json(
      { error: "No se pudieron cargar los videos" },
      { status: 500 },
    );
  }
}
