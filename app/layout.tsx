// layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import BarraDeBusqueda from "./componentes/barraDeBusqueda/barraDeBusqueda";
import { ProveedorBusqueda } from "./contexto/contextoDeBusqueda";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Clon de YouTube",
  description: "Clon de YouTube creado con Next.js",
  icons: { icon: "/youtube-icono.ico" },
};

const LayerPrincipal = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ProveedorBusqueda>
          <BarraDeBusqueda />
          {children}
        </ProveedorBusqueda>
      </body>
    </html>
  );
};

export default LayerPrincipal;
