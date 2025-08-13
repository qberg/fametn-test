import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  // Create response with existing request headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const setCookieHeader = response.headers.get("Set-Cookie");
  if (setCookieHeader) {
    const cookies = setCookieHeader.split(",").map((cookie) => {
      let cookieStr = cookie.trim();

      if (!cookieStr.toLowerCase().includes("samesite=")) {
        cookieStr += "; SameSite=Strict";
      }

      if (
        process.env.NODE_ENV === "production" &&
        !cookieStr.toLowerCase().includes("secure")
      ) {
        cookieStr += "; Secure";
      }

      if (!cookieStr.toLowerCase().includes("httponly")) {
        cookieStr += "; HttpOnly";
      }

      return cookieStr;
    });

    response.headers.set("Set-Cookie", cookies.join(", "));
  }

  // =================================================================
  // SECURITY HEADERS - FIXING ALL AUDIT VULNERABILITIES
  // =================================================================

  // FIX #1: Access-Control-Allow-Origin with wildcard (MEDIUM SEVERITY)
  // BEFORE: Access-Control-Allow-Origin: *
  // AFTER: Specific origins only, no wildcards
  const allowedOrigins = [
    "https://fametn.vercel.app",
    "https://www.fametn.vercel.app",
    "https://fametncms.minsky.in", // CMS domain
    "http://localhost:3000", // Development
    "http://localhost:3001", // Alternative dev port
  ];

  const origin = request.headers.get("Origin");
  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
  } else if (!origin) {
    // For same-origin requests, allow the current host
    response.headers.set(
      "Access-Control-Allow-Origin",
      "https://fametn.vercel.app",
    );
  }

  response.headers.set("Access-Control-Allow-Credentials", "false");
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With",
  );

  // FIX #2 & #10: Missing Anti-Clickjacking Header / X-Frame Header not Implemented
  // Prevents your site from being embedded in iframes (clickjacking attacks)
  response.headers.set("X-Frame-Options", "DENY");

  // FIX #3: Content Security Policy (CSP) Not Implemented
  // This is a comprehensive CSP that prevents XSS attacks while allowing your site to function
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://www.clarity.ms;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' blob: data: https: https://fametncms.minsky.in https://www.google-analytics.com https://ssl.google-analytics.com;
    font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com;
    connect-src 'self' https: wss: https://fametncms.minsky.in https://www.google-analytics.com https://analytics.google.com https://www.clarity.ms;
    media-src 'self' blob: data: https://fametncms.minsky.in;
    object-src 'none';
    base-uri 'self';
    form-action 'self' https://fametncms.minsky.in;
    frame-ancestors 'none';
    frame-src 'none';
    upgrade-insecure-requests;
  `
    .replace(/\s{2,}/g, " ")
    .trim();

  response.headers.set("Content-Security-Policy", cspHeader);

  // FIX #4: Referrer-Policy header not Implemented
  // Controls how much referrer information is sent with requests
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // FIX #5: Permissions-Policy Not Implemented
  // Restricts access to browser APIs (camera, microphone, etc.)
  response.headers.set(
    "Permissions-Policy",
    "geolocation=(), camera=(), microphone=(), payment=(), usb=(), magnetometer=(), gyroscope=(), fullscreen=(self)",
  );

  // FIX #6, #7, #8: Server Leaks Version Information / Version Disclosure
  // Remove or hide server information to prevent fingerprinting
  response.headers.delete("Server");
  response.headers.delete("X-Powered-By");
  response.headers.set("Server", "Web Server"); // Generic name instead of revealing technology

  // FIX #9: X-Content-Type-Options Header not Implemented
  // Prevents browsers from MIME-sniffing responses away from declared content-type
  response.headers.set("X-Content-Type-Options", "nosniff");

  // =================================================================
  // ADDITIONAL SECURITY HEADERS (BEST PRACTICES)
  // =================================================================

  // Force HTTPS connections
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains; preload",
  );

  // Disable DNS prefetching for better privacy
  response.headers.set("X-DNS-Prefetch-Control", "off");

  // Prevent IE from executing downloads in site's context
  response.headers.set("X-Download-Options", "noopen");

  // Restrict Adobe Flash/PDF cross-domain requests
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");

  return response;
}
