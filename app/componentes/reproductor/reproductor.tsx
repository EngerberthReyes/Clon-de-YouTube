"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import cssWatch from "../../styles/visualizar.module.css";

interface ReproductorProps {
  src: string | null | undefined;
  siguienteId: string | undefined;
  className: string;
}

const Reproductor = ({ src, siguienteId, className }: ReproductorProps) => {
  const router = useRouter();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setCargando(true);
    setError(false);
  }, [src]);

  const manejarError = () => {
    setError(true);
    setCargando(false);
  };

  const manejarCarga = () => {
    setCargando(false);
    setError(false);
  };

  const estaBuscando = src === undefined;
  const noExiste =
    src === null || (src !== undefined && src.endsWith("/undefined"));

  if (estaBuscando) {
    return (
      <section className={`${className} ${cssWatch.cargandoYError}`}>
        <p className={cssWatch.textoAdvertencias}>Cargando Video...</p>
      </section>
    );
  }

  if (noExiste || error) {
    return (
      <section className={`${className} ${cssWatch.cargandoYError}`}>
        <section className={cssWatch.volverAInicio}>
          <p className={cssWatch.textoAdvertencias}>Video No Encontrado</p>
          <button
            onClick={() => router.push("/")}
            className={cssWatch.botonVolver}
          >
            Volver al Inicio
          </button>
        </section>
      </section>
    );
  }

  return (
    <>
      <video
        autoPlay
        controls
        playsInline
        key={src}
        onEnded={() =>
          siguienteId &&
          router.push(`/visualizar?video=${encodeURIComponent(siguienteId)}`)
        }
        onLoadedData={manejarCarga}
        onError={manejarError}
        className={className}
      >
        {src && <source src={src} />}
        Tu Navegador No Soporta El Elemento de Video.
      </video>
    </>
  );
};

export default Reproductor;
