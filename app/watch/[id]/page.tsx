import cssWatch from "../../styles/watch.module.css";
import TarjetasVideos from "../../componentes/tarjetaVideos/tarjetaVideos";
import axios from "axios";

// Definimos la interfaz para evitar errores de tipo
interface Video {
  id: string;
  src: string;
  titulo: string;
  vistas: string;
  canal: string;
  tiempo: string;
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await params;
  const videoId = decodeURIComponent(id);

  const tituloLimpio = videoId
    .replace(/\.[^/.]+$/, "")
    .replaceAll("-", " ")
    .replaceAll("_", " ");

  return {
    title: `${tituloLimpio} - YouTube`,
    description: `Viendo ${tituloLimpio} en el YouTube Clon`,
    icons: {
      icon: "/logo-pestana.png",
    },
  };
};

const obtenerSugeridos = async (): Promise<Video[]> => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await axios.get(`${baseUrl}/api/videos`);
    return res.data;
  } catch (error) {
    console.error("Error al obtener sugeridos:", error);
    return [];
  }
};

const VerVideo = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const videoId = decodeURIComponent(id);
  const videoSrc = `/videos/${videoId}`;

  const videosSugeridos = await obtenerSugeridos();

  return (
    <main className={cssWatch.partePrincipalVideo}>
      <section className={cssWatch.video}>
        <section className={cssWatch.columnaPrincipal}>
          <section className={cssWatch.contenedorReproductor}>
            <video
              src={videoSrc}
              controls
              autoPlay
              className={cssWatch.reproductor}
            />
          </section>

          <h1 className={cssWatch.titulo}>
            {videoId
              .replace(/\.[^/.]+$/, "")
              .replaceAll("-", " ")
              .replaceAll("_", " ")}
          </h1>

          <section className={cssWatch.infoCanal}>
            <section className={cssWatch.avatarGrande} />
            <section className={cssWatch.detallesCanal}>
              <p className={cssWatch.nombreCanal}>Mi Canal</p>
              <p className={cssWatch.subs}>1.2 M suscriptores</p>
            </section>
            <button className={cssWatch.btnSuscribir}>Suscribirse</button>
          </section>
        </section>
        <aside className={cssWatch.columnaLateral}>
          <section className={cssWatch.listaSugeridos}>
            {videosSugeridos
              .filter((v) => v.id !== videoId)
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
