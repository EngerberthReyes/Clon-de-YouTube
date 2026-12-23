import { Server } from "socket.io";
import chokidar from "chokidar";
import path from "path";
import { obtenerVideos } from "@/libreria/videos";

export const config = {
  api: {
    bodyParser: false,
  },
};

const Socket = (req: any, res: any) => {
  if (!res.socket.server.io) {
    const io = new Server(res.socket.server, {
      path: "/api/socket/io",
      addTrailingSlash: false,
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    });

    res.socket.server.io = io;

    const directorioVideos = path.join(process.cwd(), "public", "videos");
    const directorioImagenes = path.join(process.cwd(), "public", "imagenes");
    const watcher = chokidar.watch([directorioVideos, directorioImagenes], {
      ignoreInitial: true,
      persistent: true,
      awaitWriteFinish: true,
    });

    watcher.on("all", async (evento) => {
      console.log(`Actualizando clientes...`);
      const videos = await obtenerVideos();
      io.emit("lista-videos", videos);
    });

    io.on("connection", (socket) => {
      console.log("Cliente conectado:", socket.id);
      obtenerVideos().then((v) => socket.emit("lista-videos", v));
    });
  }

  res.end();
};

export default Socket;
