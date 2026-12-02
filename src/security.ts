// Política de seguridad de contenido (CSP) de la web: qué puede cargar la página y desde dónde.
// Se usa en el <meta> de las páginas (ver SecurityMeta.astro) y es el mismo valor que va en el
// encabezado Content-Security-Policy de CloudFront. Si cambias la URL de la API en config.ts,
// actualiza también el encabezado de CloudFront.
import { API_URL } from './config';

const api = new URL(API_URL).origin;

const directives: Record<string, string> = {
  'default-src': "'self'",
  // Scripts propios + reCAPTCHA de Google.
  'script-src': "'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/",
  // La casilla del reCAPTCHA es un iframe de Google.
  'frame-src': 'https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/',
  // 'unsafe-inline' por los style="width:…" de las barras y gráficas; Google Fonts.
  'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src': "'self' https://fonts.gstatic.com",
  // data: = códigos QR (Authenticator y descarga de la app).
  // + mosaicos del mapa (pestaña Mapa, OpenStreetMap).
  'img-src': "'self' data: https://tile.openstreetmap.org",
  // Única API a la que la web puede llamar.
  'connect-src': `'self' ${api}`,
  'object-src': "'none'",
  'base-uri': "'self'",
  'form-action': "'self'",
  // Nadie puede meter la web en un iframe (no funciona en <meta>, solo como encabezado).
  'frame-ancestors': "'none'",
  'upgrade-insecure-requests': '',
};

/** CSP en una línea. `forMeta` quita frame-ancestors, que el navegador ignora en un <meta>. */
export function contentSecurityPolicy({ forMeta = false } = {}) {
  return Object.entries(directives)
    .filter(([k]) => !(forMeta && k === 'frame-ancestors'))
    .map(([k, v]) => (v ? `${k} ${v}` : k))
    .join('; ');
}
