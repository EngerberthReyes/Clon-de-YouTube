import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function GET() {
  try {
    const videosDir = path.join(process.cwd(), "public", "videos");

    const files = await fs.readdir(videosDir);

    const videoFiles = files.map((file) => {
      const nombreSinExt = file.replace(/\.[^/.]+$/, "");
      const extension = file.slice(file.lastIndexOf(".") + 1);

      return {
        id: file,
        src: `/videos/${file}`,
        titulo: nombreSinExt,
        vistas: "0 vistas",
        canal: "Mi Canal",
        tiempo: "Reciente",
      };
    });

    return NextResponse.json(videoFiles);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
