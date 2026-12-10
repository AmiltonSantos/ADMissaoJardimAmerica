/** @type {import('next').NextConfig} */
const nextConfig = {
  // Rotas antigas renomeadas: mantém links e indexação do Google (301)
  async redirects() {
    return [
      { source: "/about", destination: "/historia", permanent: true },
      { source: "/blog", destination: "/programacao", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
        port: "",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
      },
    ],
  },
};

module.exports = nextConfig;
