import cssInicio from "./styles/inicio.module.css";
import TarjetasVideos from "./componentes/tarjetaVideos/tarjetaVideos";
import axios from "axios";

interface Video {
  id: string;
  src: string;
  imagen?: string;
  titulo: string;
  vistas: string;
  canal: string;
  tiempo: string;
}

export const metadata = {
  title: "Clon de YouTube",
  description: "Clon de YouTube creado con Next.js",
  icons: {
    icon: "/logo-pestana.png",
  },
};

const obtenerVideos = async (): Promise<Video[]> => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await axios.get(`${baseUrl}/api/videos`, {
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching videos con Axios:", error);
    return [];
  }
};

const Inicio = async () => {
  const videos = await obtenerVideos();

  return (
    <section>
      <main className={cssInicio.flexVideos}>
        {videos.map((video) => (
          <TarjetasVideos key={video.id} video={video} />
        ))}
      </main>
    </section>
  );
};

export default Inicio;
