/** @type {import('next').NextConfig} */
// Production is https://streambim-widgets.viktor-osterdahl.workers.dev/ at the domain root.
// Leave NEXT_PUBLIC_BASE_PATH unset. A value is only for a subpath host.
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");

const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
