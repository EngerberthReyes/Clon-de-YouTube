import { NextResponse } from "next/server";
import { obtenerVideos } from "../video/video";

export async function GET() {
  const videos = await obtenerVideos();
  return NextResponse.json(videos);
}
