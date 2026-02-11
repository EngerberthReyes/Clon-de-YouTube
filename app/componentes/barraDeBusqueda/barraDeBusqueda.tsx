import Image from "next/image";
import Link from "next/link";
import cssInicio from "../../styles/inicio.module.css";

const BarraDeBusqueda = () => {
  return (
    <header className={cssInicio.seccionSuperior}>
      <Link href={`/`} className={cssInicio.enlaceVideo}>
        <section className={cssInicio.imagenInicial}>
          <Image
            src="/next.svg"
            className="dark:invert"
            alt="Next.js logo"
            width={100}
            height={20}
            priority
          />
        </section>
      </Link>

      <nav className={cssInicio.seccionFueraBusqueda}>
        <section className={cssInicio.contenedorInput}>
          <input
            type="text"
            placeholder="Buscar"
            className={cssInicio.inputBusqueda}
          />
          <button className={cssInicio.seccionBusqueda}>
            <span>🔍</span>
          </button>
        </section>
        <button className={cssInicio.iconoMicrofono}>
          <span>🎤</span>
        </button>
      </nav>

      <section className={cssInicio.botonIniciarSesion}>
        <button className={cssInicio.btnCisne}>Iniciar Sesión</button>
      </section>
    </header>
  );
};

export default BarraDeBusqueda;
