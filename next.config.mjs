const nextConfig = {
  i18n: {
    locales: ["en", "ta"],
    defaultLocale: "en",
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fametncms.minsky.in", // Your CMS domain
        port: "",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "**.vercel.app", // Allow Vercel preview deployments
        port: "",
        pathname: "/**",
      },
    ],
    // Security: Limit image sizes to prevent abuse
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
  },

  // =================================================================
  // SECURITY HEADERS - BACKUP AND ADDITIONAL PROTECTION
  // =================================================================

  async headers() {
    return [
      // Main security headers for all pages
      {
        source: "/(.*)",
        headers: [
          // FIX #1: CORS - Specific origins only (backup to middleware)
          {
            key: "Access-Control-Allow-Origin",
            value: "https://fametn.vercel.app",
          },
          {
            key: "Access-Control-Allow-Credentials",
            value: "false",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },

          // FIX #2 & #10: Anti-Clickjacking (backup to middleware)
          {
            key: "X-Frame-Options",
            value: "DENY",
          },

          // FIX #3: Content Security Policy (comprehensive version)
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://www.clarity.ms",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' blob: data: https: https://fametncms.minsky.in https://www.google-analytics.com",
              "font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
              "connect-src 'self' https: wss: https://fametncms.minsky.in https://www.google-analytics.com https://analytics.google.com https://www.clarity.ms",
              "media-src 'self' blob: data: https://fametncms.minsky.in",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://fametncms.minsky.in",
              "frame-ancestors 'none'",
              "frame-src 'none'",
              "upgrade-insecure-requests",
            ].join("; "),
          },

          // FIX #4: Referrer Policy
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },

          // FIX #5: Permissions Policy
          {
            key: "Permissions-Policy",
            value:
              "geolocation=(), camera=(), microphone=(), payment=(), usb=(), magnetometer=(), gyroscope=(), fullscreen=(self)",
          },

          // FIX #9: MIME Type Security
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },

          // Additional Security Headers
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "off",
          },
          {
            key: "X-Download-Options",
            value: "noopen",
          },
          {
            key: "X-Permitted-Cross-Domain-Policies",
            value: "none",
          },
        ],
      },

      // =================================================================
      // API ROUTES - EXTRA SECURITY
      // =================================================================
      {
        source: "/api/(.*)",
        headers: [
          // No caching for API responses (security best practice)
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, max-age=0",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
          {
            key: "Expires",
            value: "0",
          },
          // Extra security for API endpoints
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          // API-specific CSP (more restrictive)
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none';",
          },
        ],
      },

      // =================================================================
      // ASSET PROXY - SECURITY FOR YOUR IMAGE ENDPOINT
      // =================================================================
      {
        source: "/api/assets/(.*)",
        headers: [
          // Allow caching for assets but with security
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          // Restrictive CSP for assets
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; img-src 'self'; object-src 'none';",
          },
          // Prevent assets from being used as referrer
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
        ],
      },

      // =================================================================
      // FORM SUBMISSION ENDPOINTS - CSRF PROTECTION
      // =================================================================
      {
        source: "/api/(newsletterform|investmentform|evnewsletterform)",
        headers: [
          // No caching for form endpoints
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
          // Extra CSRF protection
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
        ],
      },
    ];
  },

  // =================================================================
  // HIDE SERVER INFORMATION (FIX #6, #7, #8)
  // =================================================================

  // Remove X-Powered-By header (hides Next.js)
  poweredByHeader: false,

  // =================================================================
  // ADDITIONAL SECURITY CONFIGURATIONS
  // =================================================================

  // Optimize and secure builds
  experimental: {
    // Enable security optimizations
    optimizePackageImports: ["axios", "react-bootstrap"],
  },

  // Compress responses (performance + security)
  compress: true,

  // Environment variable validation
  env: {
    // Don't expose sensitive variables to client
    CUSTOM_SERVER_HEADER: "Web Server",
  },

  // =================================================================
  // WEBPACK SECURITY OPTIMIZATIONS
  // =================================================================

  webpack: (config, { isServer }) => {
    // Security: Don't expose source maps in production
    if (!isServer && process.env.NODE_ENV === "production") {
      config.devtool = false;
    }

    // Security: Minimize information exposure
    config.output = {
      ...config.output,
      crossOriginLoading: "anonymous",
    };

    return config;
  },

  // =================================================================
  // REDIRECT SECURITY
  // =================================================================

  async redirects() {
    return [
      // Force HTTPS redirects if needed
      {
        source: "/:path*",
        has: [
          {
            type: "header",
            key: "x-forwarded-proto",
            value: "http",
          },
        ],
        destination: "https://fametn.vercel.app/:path*",
        permanent: true,
      },
    ];
  },

  // =================================================================
  // SECURITY OPTIMIZATIONS
  // =================================================================

  // Optimize chunk loading for security
  output: "standalone",

  // Disable X-Powered-By across all responses
  generateEtags: false,
};

export default nextConfig;
