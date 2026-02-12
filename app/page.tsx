import cssInicio from "./styles/inicio.module.css";
import TarjetasVideos from "./componentes/tarjetaVideos/tarjetaVideos";
import { obtenerVideos } from "./api/video/video";

export const metadata = {
  title: "Clon de YouTube",
  description: "Clon de YouTube creado con Next.js",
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
