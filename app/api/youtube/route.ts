import { NextResponse } from "next/server";

export const revalidate = 3600; // revalida a cada 1 hora

type VideoItem = {
  videoId: string;
  title: string;
  publishedAt: string;
  thumb: string;
};

// &amp; por último: senão "&amp;lt;" vira "<" (decodificação dupla)
function decodeXml(str: string) {
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

// "CULTO DE ENSINO  - 03/11/2026 - AD Missão." → "culto de ensino - 03/11/2026 - ad missão"
function normalizarTitulo(titulo: string) {
  return titulo
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[\s.]+$/, "")
    .trim();
}

async function resolveChannelId(handle: string): Promise<string | null> {
  try {
    const res = await fetch(`https://www.youtube.com/@${handle}`, {
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 86400 }, // canal muda raramente — cache 24h
    });
    const html = await res.text();
    const match =
      html.match(/"channelId":"(UC[^"]+)"/) ??
      html.match(/"externalId":"(UC[^"]+)"/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

// XML do feed RSS do YouTube, ou null se falhar / não tiver vídeos
async function buscarFeed(parametro: string): Promise<string | null> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?${parametro}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const xml = await res.text();
    return xml.includes("<entry>") ? xml : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const channelId =
    process.env.YOUTUBE_CHANNEL_ID ||
    (await resolveChannelId("admissaojardimamerica"));

  if (!channelId) {
    return NextResponse.json({ videos: [] });
  }

  try {
    // Só as transmissões ao vivo (cultos): playlist automática "UULV" + ID do canal sem o "UC".
    // O feed geral do canal mistura Shorts e enchia a lista com cortes curtos.
    // Se a playlist falhar ou vier vazia, usa o feed geral como reserva.
    const xml =
      (await buscarFeed(`playlist_id=UULV${channelId.slice(2)}`)) ??
      (await buscarFeed(`channel_id=${channelId}`));

    if (!xml) {
      return NextResponse.json({ videos: [] });
    }

    const entries = Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g));

    const todos: VideoItem[] = entries.map((match) => {
      const entry = match[1];
      const videoId =
        (entry.match(/<yt:videoId>(.*?)<\/yt:videoId>/) ?? [])[1] ?? "";
      const title =
        (entry.match(/<media:title[^>]*>(.*?)<\/media:title>/) ?? [])[1] ??
        (entry.match(/<title>(.*?)<\/title>/) ?? [])[1] ??
        "";
      const publishedAt =
        (entry.match(/<published>(.*?)<\/published>/) ?? [])[1] ?? "";

      return {
        videoId,
        title: decodeXml(title),
        publishedAt,
        thumb: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      };
    });

    // Quando a transmissão ao vivo cai ou falha ao iniciar, o canal reabre
    // outra live com o MESMO título → vídeos com IDs diferentes e título
    // repetido (às vezes um deles fica vazio, com 0s e 0 views).
    // O feed vem do mais novo para o mais antigo, então mantemos só a
    // primeira ocorrência de cada título (a transmissão mais recente).
    const vistos = new Set<string>();
    const videos = todos
      .filter((v) => {
        if (!v.videoId) return false;
        const chave = normalizarTitulo(v.title);
        if (vistos.has(chave)) return false;
        vistos.add(chave);
        return true;
      })
      .slice(0, 8);

    return NextResponse.json({ videos });
  } catch {
    return NextResponse.json({ videos: [] });
  }
}
