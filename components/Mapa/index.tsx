"use client";

import { GoogleMap, InfoWindow, Marker, useLoadScript } from "@react-google-maps/api";
import Image from "next/image";
import { Fragment, useState } from "react";
import { filiais } from "@/lib/filiais";

const CENTRO = { lat: -16.6869, lng: -49.2648 };

const Mapa = () => {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [emFoco, setEmFoco] = useState<number | null>(null);

  // Sem isso, chave ausente/inválida deixava "Carregando mapa..." para sempre
  if (loadError) {
    return (
      <div className="flex h-[600px] w-full items-center justify-center bg-gray-100 px-4 text-center text-body-color dark:bg-dark">
        Não foi possível carregar o mapa. Tente novamente mais tarde.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-[600px] w-full items-center justify-center bg-gray-100 text-body-color dark:bg-dark">
        Carregando mapa...
      </div>
    );
  }

  return (
    <div className="h-[600px] w-full">
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={CENTRO}
        zoom={12}
        options={{ gestureHandling: "greedy", scrollwheel: true }}
      >
        {filiais.map((filial) => (
          <Fragment key={filial.id}>
            <Marker
              position={{ lat: filial.lat, lng: filial.lng }}
              title={filial.nome}
              onClick={() => setSelecionada(filial.id)}
              onMouseOver={() => setEmFoco(filial.id)}
              onMouseOut={() => setEmFoco(null)}
              icon={{ url: filial.icon, scaledSize: new google.maps.Size(26, 32) }}
              label={selecionada === filial.id ? "✔" : undefined}
            />

            {/* Foto do Street View ao passar o mouse */}
            {emFoco === filial.id && (
              <InfoWindow
                position={{ lat: filial.lat, lng: filial.lng }}
                options={{ pixelOffset: new google.maps.Size(0, -30) }}
              >
                <div className="w-[200px] overflow-hidden rounded-[10px]">
                  <Image
                    src={`/api/streetview?id=${filial.id}`}
                    unoptimized
                    alt={filial.nome}
                    width={200}
                    height={120}
                    className="h-[120px] w-full object-cover"
                  />
                  <div className="p-2 text-xs font-medium">{filial.nome}</div>
                </div>
              </InfoWindow>
            )}
          </Fragment>
        ))}
      </GoogleMap>
    </div>
  );
};

export default Mapa;
