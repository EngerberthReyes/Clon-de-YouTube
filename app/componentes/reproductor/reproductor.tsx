"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import cssWatch from "../../styles/watch.module.css";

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
        <section className={cssWatch.cargandoYError}></section>
        <p>Buscando Video...</p>
      </section>
    );
  }

  if (noExiste || error) {
    return (
      <section className={`${className} ${cssWatch.cargandoYError}`}>
        <section className={cssWatch.volverAInicio}>
          <h2>Video No Encontrado.</h2>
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
    <section className={cssWatch.cargandoYError}>
      {cargando && (
        <section className={cssWatch.cargandoYError}>
          <section className={cssWatch.cargandoYError}></section>
          <p>Cargando video...</p>
        </section>
      )}

      <video
        autoPlay
        controls
        playsInline
        key={src}
        onEnded={() =>
          siguienteId &&
          router.push(`/watch/${encodeURIComponent(siguienteId)}`)
        }
        onLoadedData={manejarCarga}
        onError={manejarError}
        className={className}
      >
        {src && <source src={src} />}
        Tu Navegador No Soporta El Elemento de Video.
      </video>
    </section>
  );
};

export default Reproductor;
