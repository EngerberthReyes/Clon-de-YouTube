"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface BusquedaContexto {
  termino: string;
  setTermino: (val: string) => void;
}

const BusquedaContext = createContext<BusquedaContexto | undefined>(undefined);

export const ProveedorBusqueda = ({ children }: { children: ReactNode }) => {
  const [termino, setTermino] = useState("");

  return (
    <BusquedaContext.Provider value={{ termino, setTermino }}>
      {children}
    </BusquedaContext.Provider>
  );
};

export const useBusqueda = () => {
  const contexto = useContext(BusquedaContext);
  if (!contexto) {
    throw new Error("useBusqueda debe usarse dentro de un BusquedaProvider");
  }
  return contexto;
};
