import type { FlowerTypeId } from '../types/florihub';

// Drop your own photos into public/images/ with these exact filenames
// and they will load automatically. Otherwise the SVG fallback below is shown.
export const FLOWER_LOCAL_IMAGES: Record<FlowerTypeId, string> = {
  mallige: '/images/mallige.jpg',
  jajji: '/images/jajji.jpg',
  marigold: '/images/marigold.jpg',
  garlands: '/images/garlands.jpg',
};

const SVG_FALLBACK_CACHE: Partial<Record<FlowerTypeId, string>> = {};

export function getFlowerFallbackSvg(flowerType: FlowerTypeId): string {
  const cached = SVG_FALLBACK_CACHE[flowerType];
  if (cached) return cached;

  const palettes: Record<
    FlowerTypeId,
    { bg1: string; bg2: string; petal: string; center: string; label: string; sub: string }
  > = {
    mallige: {
      bg1: '#0f3d2e',
      bg2: '#1f6e50',
      petal: '#fefcf5',
      center: '#eab308',
      label: 'Udupi Mallige',
      sub: 'GI No. 70 Coastal Jasmine',
    },
    jajji: {
      bg1: '#5c1433',
      bg2: '#9d174d',
      petal: '#fce7f3',
      center: '#f59e0b',
      label: 'Jajji Jasmine',
      sub: 'Fragrant Tulunadu Pink Buds',
    },
    marigold: {
      bg1: '#78350f',
      bg2: '#d97706',
      petal: '#fde047',
      center: '#ea580c',
      label: 'Chendu Hoovu',
      sub: 'Temple & Stage Marigold',
    },
    garlands: {
      bg1: '#451a03',
      bg2: '#b45309',
      petal: '#fef3c7',
      center: '#dc2626',
      label: 'Festival Garlands',
      sub: 'Hand-tied Pooja Maale',
    },
  };

  const p = palettes[flowerType];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="420" fill="url(#bg)"/>
    <circle cx="110" cy="80" r="140" fill="#ffffff" fill-opacity="0.06"/>
    <circle cx="510" cy="340" r="170" fill="#ffffff" fill-opacity="0.05"/>
    <g transform="translate(300 185)">
      <ellipse cx="0" cy="-58" rx="28" ry="52" fill="${p.petal}" transform="rotate(0)"/>
      <ellipse cx="0" cy="-58" rx="28" ry="52" fill="${p.petal}" transform="rotate(60)"/>
      <ellipse cx="0" cy="-58" rx="28" ry="52" fill="${p.petal}" transform="rotate(120)"/>
      <ellipse cx="0" cy="-58" rx="28" ry="52" fill="${p.petal}" transform="rotate(180)"/>
      <ellipse cx="0" cy="-58" rx="28" ry="52" fill="${p.petal}" transform="rotate(240)"/>
      <ellipse cx="0" cy="-58" rx="28" ry="52" fill="${p.petal}" transform="rotate(300)"/>
      <circle cx="0" cy="0" r="24" fill="${p.center}"/>
      <circle cx="0" cy="0" r="12" fill="#ffffff" fill-opacity="0.35"/>
    </g>
    <text x="300" y="325" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="800">${p.label}</text>
    <text x="300" y="356" text-anchor="middle" fill="#fef9c3" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="500">${p.sub}</text>
  </svg>`;

  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  SVG_FALLBACK_CACHE[flowerType] = uri;
  return uri;
}

export function getFlowerImage(flowerType: FlowerTypeId): string {
  return FLOWER_LOCAL_IMAGES[flowerType];
}

export function sanitizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return '';
}
