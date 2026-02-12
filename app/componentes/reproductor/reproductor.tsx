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
    <video
      autoPlay
      controls
      playsInline
      className={className}
      onEnded={alTerminar}
      key={src}
    >
      <source src={src} />
    </video>
  );
};

export default Reproductor;
