// componentes/barraDeBusqueda/barraDeBusqueda.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import cssInicio from "../../styles/inicio.module.css";
import { useBusqueda } from "../../contexto/contextoDeBusqueda";

const BarraDeBusqueda = () => {
  const { setTermino } = useBusqueda();

  return (
    <header className={cssInicio.seccionSuperior}>
      <Link href="/" className={cssInicio.enlaceVideo}>
        <section className={cssInicio.imagenInicial}>
          <Image
            src="/youtube-icono.png"
            alt="YouTube Clon"
            width={40}
            height={40}
            priority
          />
          <h2 className={cssInicio.tituloYoutube}>YouTube Clon</h2>
        </section>
      </Link>

      <nav className={cssInicio.seccionFueraBusqueda}>
        <section className={cssInicio.contenedorInput}>
          <input
            type="text"
            placeholder="Buscar"
            className={cssInicio.inputBusqueda}
            onChange={(e) => setTermino(e.target.value)}
          />
          <button className={cssInicio.seccionBusqueda} tabIndex={0}>
            <span className={cssInicio.lupa}>🔍</span>
          </button>
        </section>
        <button className={cssInicio.iconoMicrofono}>
          <span>🎤</span>
        </button>
      </nav>

      <Link href="/">
        <section className={cssInicio.botonIniciarSesion}>
          <button className={cssInicio.textoInicialSesion}>
            Iniciar Sesión
          </button>
        </section>
      </Link>
    </header>
  );
};

export default BarraDeBusqueda;
