const config = {
  poweredByHeader: false,
  experimental: { cpus: 2 },
  async headers() {
    const production = process.env.NODE_ENV === "production";
    const csp =
      "default-src 'self'; script-src 'self' 'unsafe-inline'" +
      (production ? "" : " 'unsafe-eval'") +
      "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'" +
      (production ? "" : " ws:") +
      "; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
    ];
  },
};
export default config;
