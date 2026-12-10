import { NextRequest, NextResponse } from "next/server";
import { filialPorId } from "@/lib/filiais";

// Só serve fotos das congregações cadastradas: coordenada livre na URL
// deixaria qualquer um gastar a cota da chave do Google Maps
export async function GET(req: NextRequest) {
  const filial = filialPorId(Number(req.nextUrl.searchParams.get("id")));

  if (!filial) {
    return new NextResponse("Congregação não encontrada", { status: 404 });
  }

  const apiKey =
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return new NextResponse("API key not configured", { status: 500 });
  }

  const url =
    `https://maps.googleapis.com/maps/api/streetview` +
    `?size=400x250&location=${filial.lat},${filial.lng}&fov=90&pitch=5&key=${apiKey}`;

  const res = await fetch(url, {
    next: { revalidate: 86400 }, // cache 24h no servidor
  });

  if (!res.ok) {
    return new NextResponse("Street View fetch failed", { status: res.status });
  }

  const buffer = await res.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "image/jpeg",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
