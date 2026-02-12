"use client";

import { useRouter } from "next/navigation";
import cssWatch from "../../styles/watch.module.css";

interface ReproductorProps {
  src: string;
  siguienteId: string | undefined;
  className: string;
}

const Reproductor = ({ src, siguienteId, className }: ReproductorProps) => {
  const router = useRouter();

  const alTerminar = () => {
    if (siguienteId) {
      router.push(`/watch/${encodeURIComponent(siguienteId)}`);
    }
  };

  return (
    <section className={cssWatch.reproductor}>
      <video
        autoPlay
        controls
        playsInline
        className={cssWatch.reproductor}
        onEnded={alTerminar}
        key={src}
      >
        <source src={src} type="video/mp4" />
        Tu navegador no soporta el elemento de video.
      </video>
    </section>
  );
};

export default Reproductor;
