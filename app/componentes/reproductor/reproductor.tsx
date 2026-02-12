"use client";

import { useRouter } from "next/navigation";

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
    <div className={className}>
      <video
        autoPlay
        controls
        playsInline
        style={{ width: "100%", display: "block", borderRadius: "8px" }}
        onEnded={alTerminar}
        key={src}
      >
        <source src={src} type="video/mp4" />
        Tu navegador no soporta el elemento de video.
      </video>
    </div>
  );
};

export default Reproductor;
