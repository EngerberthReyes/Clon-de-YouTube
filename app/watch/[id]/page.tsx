import cssWatch from "../../styles/watch.module.css";
import TarjetasVideos from "../../componentes/tarjetaVideos/tarjetaVideos";
import { obtenerVideos } from "@/libreria/videos";
import Reproductor from "../../componentes/reproductor/reproductor";

const VerVideo = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const videoId = decodeURIComponent(id);
  const videoSrc = `/videos/${videoId}`;

  const videosSugeridos = await obtenerVideos();

  const indexActual = videosSugeridos.findIndex((v) => v.id === videoId);
  const siguienteVideo = videosSugeridos[indexActual + 1] || videosSugeridos[0];

  return (
    <main className={cssWatch.partePrincipalVideo}>
      <section className={cssWatch.video}>
        <section className={cssWatch.columnaPrincipal}>
          <section className={cssWatch.contenedorReproductor}>
            <Reproductor
              src={videoSrc}
              siguienteId={siguienteVideo?.id}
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
