import cssInicio from "./styles/inicio.module.css";
import Image from "next/image";

export const metadata = {
  title: "Inicio",
  icons: {
    icon: "/logo-pestana.png",
    shortcut: "/logo-pestana.png",
    apple: "/apple-icon.png",
  },
};

const inicio = () => {
  const videos = [
    {
      id: 1,
      titulo: "Cómo aprender Next.js en 10 minutos",
      imagen: "/next.svg",
      vistas: "150K vistas",
      canal: "Tech Academy",
      tiempo: "hace 2 días",
    },
    {
      id: 2,
      titulo: "Configurando el Layout y Metadata",
      imagen: "/next.svg",
      vistas: "85K vistas",
      canal: "Dev Master",
      tiempo: "hace 5 horas",
    },
    {
      id: 3,
      titulo: "Tips de CSS con Tailwind",
      imagen: "/next.svg",
      vistas: "1.2M vistas",
      canal: "Design Pro",
      tiempo: "hace 1 año",
    },
  ];
  return (
    <section>
      <section>
        <main>
          <header className={cssInicio.seccionSuperior}>
            <section className={cssInicio.imagenInicial}>
              <Image
                className="dark:invert"
                src="/next.svg"
                alt="Next.js logo"
                width={100}
                height={20}
                priority
              />
            </section>
            <section className={cssInicio.seccionFueraBusqueda}>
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
            </section>
            <section className={cssInicio.botonIniciarSesion}>
              <button className={cssInicio.btnCisne}>Iniciar Sesión</button>
            </section>
          </header>
          <section className={cssInicio.flexVideos}>
            {videos.map((video) => (
              <section key={video.id} className={cssInicio.tarjetaVideo}>
                <section className={cssInicio.contenedorImagen}>
                  <Image
                    src={video.imagen}
                    alt={video.titulo}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className={cssInicio.imagen}
                  />
                </section>
                <section className={cssInicio.info}>
                  <section className={cssInicio.avatar} />
                  <section className={cssInicio.textos}>
                    <h3 className={cssInicio.titulo}>{video.titulo}</h3>
                    <p className={cssInicio.canal}>{video.canal}</p>
                    <p className={cssInicio.metadatos}>
                      {video.vistas} • {video.tiempo}
                    </p>
                  </section>
                </section>
              </section>
            ))}
          </section>
        </main>
      </section>
    </section>
  );
};

export default inicio;
