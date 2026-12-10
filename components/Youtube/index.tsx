"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import SectionTitle from "../Common/SectionTitle";
import ModalVideo from "react-modal-video";
import { REDES } from "@/lib/igreja";

type VideoItem = {
  videoId: string;
  title: string;
  publishedAt: string;
  thumb: string;
};

const SkeletonCard = () => (
  <div className="w-full px-4 md:w-1/2 lg:w-1/3">
    <div className="mx-auto mb-10 max-w-[370px] animate-pulse overflow-hidden rounded-md">
      <div className="aspect-[77/40] bg-gray-200 dark:bg-gray-700" />
      <div className="bg-white p-4 dark:bg-dark">
        <div className="mx-auto h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  </div>
);

const Youtube = () => {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setOpen] = useState(false);
  const [videoId, setVideoId] = useState("");

  useEffect(() => {
    fetch("/api/youtube")
      .then((r) => r.json())
      .then((data) => setVideos(data.videos ?? []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="relative z-10 py-16 md:py-20 lg:py-28">
      <div className="container">
        <SectionTitle
          title="CANAL DO YOUTUBE"
          paragraph="@admissaojardimamerica"
          center
          mb="80px"
        />

        <div className="-mx-4 flex flex-wrap">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : videos.map((video) => (
                <div key={video.videoId} className="w-full px-4 md:w-1/2 lg:w-1/3">
                  <div className="mx-auto mb-10 max-w-[370px] overflow-hidden rounded-md">
                    <div className="relative aspect-[77/40]">
                      <Image
                        src={video.thumb}
                        alt={video.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />

                      <div className="absolute right-0 top-0 flex h-full w-full items-center justify-center">
                        <button
                          aria-label="video play button"
                          onClick={() => {
                            setVideoId(video.videoId);
                            setOpen(true);
                          }}
                          className="flex h-[70px] w-[70px] items-center justify-center rounded-full bg-white bg-opacity-75 text-primary transition hover:bg-opacity-100"
                        >
                          <svg width="16" height="18" viewBox="0 0 16 18" className="fill-current">
                            <path d="M15.5 8.13397C16.1667 8.51888 16.1667 9.48112 15.5 9.86602L2 17.6603C1.33333 18.0452 0.499999 17.564 0.499999 16.7942L0.5 1.20577C0.5 0.43597 1.33333 -0.0451549 2 0.339745L15.5 8.13397Z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="bg-white p-4 text-center dark:bg-dark">
                      <h3 className="line-clamp-2 text-base font-semibold text-black dark:text-white">{video.title}</h3>
                    </div>
                  </div>
                </div>
              ))}
        </div>

        {/* Feed indisponível: em vez de seção vazia, leva direto ao canal */}
        {!loading && videos.length === 0 && (
          <p className="text-center text-body-color">
            Não foi possível carregar os vídeos agora.{" "}
            <a
              href={REDES.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Assista no nosso canal
            </a>
            .
          </p>
        )}
      </div>

      <ModalVideo
        channel="youtube"
        autoplay
        isOpen={isOpen}
        videoId={videoId}
        onClose={() => setOpen(false)}
      />

      <div className="absolute bottom-0 left-0 right-0 z-[-1] h-full w-full bg-[url(/images/video/shape.svg)] bg-cover bg-center bg-no-repeat" />
    </section>
  );
};

export default Youtube;
