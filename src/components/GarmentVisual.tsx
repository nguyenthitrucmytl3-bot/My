import { useState } from 'react';
import type { SoulessProduct } from '../data/soulessData';

interface GarmentVisualProps {
  product: SoulessProduct;
  className?: string;
}

export function GarmentVisual({ product, className = '' }: GarmentVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    return (
      <div className={`relative w-full aspect-[4/3] overflow-hidden bg-[#E7E6E1] ${className}`}>
        <img
          src={product.image}
          alt={`${product.name} — ${product.colorway}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const isLong = product.category === 'long';
  const isLightGarment =
    product.swatchHex.toUpperCase().startsWith('#F') ||
    product.swatchHex.toUpperCase().startsWith('#E');
  const strokeColor = isLightGarment ? '#C8C7C0' : '#2C2C30';
  const ribColor = isLightGarment ? '#E2E1DB' : '#222226';

  return (
    <div
      className={`relative w-full aspect-[4/3] overflow-hidden bg-[#E7E6E1] flex flex-col items-center justify-center p-5 ${className}`}
    >
      <svg
        viewBox="0 0 320 230"
        className="w-full h-full max-w-[270px] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        role="img"
        aria-label={`${product.name} — ${product.colorway}`}
      >
        <defs>
          <filter id={`shadow-${product.id}`} x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#000000" floodOpacity="0.11" />
          </filter>
        </defs>

        <g filter={`url(#shadow-${product.id})`}>
          {isLong ? (
            <>
              {/* Boxy Long Sleeve silhouette */}
              <path
                d="M126 36 C138 48, 182 48, 194 36 L228 48 L296 146 L273 161 L226 104 L226 202 L94 202 L94 104 L47 161 L24 146 L92 48 Z"
                fill={product.swatchHex}
                stroke={strokeColor}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              {/* Ribbed cuffs */}
              <path d="M24 146 L47 161 L55 151 L33 136 Z" fill={ribColor} stroke={strokeColor} strokeWidth="1" />
              <path d="M296 146 L273 161 L265 151 L287 136 Z" fill={ribColor} stroke={strokeColor} strokeWidth="1" />
            </>
          ) : (
            /* Boxy Short Sleeve dropped-shoulder silhouette */
            <path
              d="M124 36 C138 49, 182 49, 196 36 L232 49 L282 96 L252 126 L228 106 L228 202 L92 202 L92 106 L68 126 L38 96 L88 49 Z"
              fill={product.swatchHex}
              stroke={strokeColor}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          )}

          {/* Thick 2.8cm Spandex Double-Ribbed Collar */}
          <path
            d="M124 36 C138 52, 182 52, 196 36 L191 29 C178 41, 142 41, 129 29 Z"
            fill={ribColor}
            stroke={strokeColor}
            strokeWidth="1.4"
          />
          <path
            d="M129 29 C143 38, 177 38, 191 29"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Dropped-shoulder seam lines */}
          <line x1="94" y1="53" x2="94" y2="104" stroke={strokeColor} strokeWidth="0.9" opacity="0.5" />
          <line x1="226" y1="53" x2="226" y2="104" stroke={strokeColor} strokeWidth="0.9" opacity="0.5" />

          {/* Bottom hem double stitch */}
          <line x1="94" y1="194" x2="226" y2="194" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="3 2" opacity="0.6" />

          {/* Graphic Motif */}
          {product.graphicType === 'star' && (
            <polygon
              points="160,76 167,96 188,96 171,109 177,129 160,117 143,129 149,109 132,96 153,96"
              fill={product.inkHex}
            />
          )}

          {product.graphicType === 'wordmark' && (
            <g>
              <text
                x="160"
                y="102"
                textAnchor="middle"
                fill={product.inkHex}
                fontSize="14"
                fontWeight="800"
                letterSpacing="3.5"
                fontFamily="Archivo, sans-serif"
              >
                SOULESS
              </text>
              <text
                x="160"
                y="116"
                textAnchor="middle"
                fill={product.inkHex}
                fontSize="6.5"
                fontWeight="600"
                letterSpacing="2"
                opacity="0.72"
                fontFamily="JetBrains Mono, monospace"
              >
                ATELIER 250GSM
              </text>
            </g>
          )}

          {product.graphicType === 'vintage' && (
            <g>
              <rect
                x="136"
                y="78"
                width="48"
                height="48"
                fill="none"
                stroke={product.inkHex}
                strokeWidth="2"
              />
              <text
                x="160"
                y="107"
                textAnchor="middle"
                fill={product.inkHex}
                fontSize="16"
                fontWeight="800"
                fontFamily="Archivo, sans-serif"
              >
                SL
              </text>
              <text
                x="160"
                y="138"
                textAnchor="middle"
                fill={product.inkHex}
                fontSize="6"
                letterSpacing="2"
                opacity="0.75"
                fontFamily="JetBrains Mono, monospace"
              >
                EST. 2026
              </text>
            </g>
          )}

          {product.graphicType === 'window' && (
            <g>
              <rect x="134" y="76" width="52" height="58" fill="none" stroke={product.inkHex} strokeWidth="2" />
              <line x1="160" y1="76" x2="160" y2="134" stroke={product.inkHex} strokeWidth="1.5" />
              <line x1="134" y1="105" x2="186" y2="105" stroke={product.inkHex} strokeWidth="1.5" />
              <circle cx="147" cy="91" r="5" fill="#B91C1C" />
              <text
                x="160"
                y="147"
                textAnchor="middle"
                fill={product.inkHex}
                fontSize="6"
                letterSpacing="1.8"
                fontFamily="JetBrains Mono, monospace"
              >
                RETRO WINDOW
              </text>
            </g>
          )}

          {product.graphicType === 'flag' && (
            <g>
              <rect x="135" y="80" width="50" height="34" fill="none" stroke={product.inkHex} strokeWidth="1.8" />
              <line x1="135" y1="97" x2="185" y2="97" stroke={product.inkHex} strokeWidth="1.4" />
              <polygon points="151,85 153,90 158,90 154,93 155,98 151,95 147,98 148,93 144,90 149,90" fill={product.inkHex} />
            </g>
          )}

          {product.graphicType === 'minimal' && (
            <text
              x="192"
              y="88"
              textAnchor="middle"
              fill={product.inkHex}
              fontSize="7"
              fontWeight="700"
              letterSpacing="1.6"
              fontFamily="Archivo, sans-serif"
            >
              SL®
            </text>
          )}
        </g>
      </svg>

      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-[#5C5C57]">
        <span>250GSM Boxy</span>
        <span>Bo cổ 2.8cm</span>
      </div>
    </div>
  );
}
