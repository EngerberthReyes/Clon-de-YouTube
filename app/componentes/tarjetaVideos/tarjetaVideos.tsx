"use client";

import Link from "next/link";
import css from "../../styles/inicio.module.css";

interface Video {
  id: string;
  src: string;
  titulo: string;
  vistas: string;
  canal: string;
  tiempo: string;
}

export default function TarjetasVideos({
  video,
  variante = "inicio",
}: {
  video: Video;
  variante?: "inicio" | "lateral";
}) {
  const claseContenedor = `${css.tarjetaVideo} ${variante === "lateral" ? css.tarjetaLateral : ""}`;

  return (
    <article className={claseContenedor}>
      <Link href={`/watch/${video.id}`} className={css.enlaceVideo}>
        <section className={css.contenedorImagen}>
          <video
            src={`${video.src}#t=0.5`}
            className={css.imagen}
            muted
            onMouseEnter={(e) => e.currentTarget.play()}
            onMouseLeave={(e) => {
              e.currentTarget.pause();
              e.currentTarget.currentTime = 0.5;
            }}
          />
        </section>
      </Link>
      <section className={css.info}>
        {variante === "inicio" && <section className={css.avatar} />}

        <section className={css.textos}>
          <Link href={`/watch/${video.id}`} className={css.enlaceVideo}>
            <h3 className={css.titulo}>{video.titulo}</h3>
          </Link>
          <p className={css.canal}>{video.canal}</p>
          <Link href={`/watch/${video.id}`} className={css.enlaceVideo}>
            <p className={css.metadatos}>
              {video.vistas} • {video.tiempo}
            </p>
          </Link>
        </section>
      </section>
    </article>
  );
}
