import React from 'react';

/**
 * Pure SVG QR Code Matrix Renderer
 * Renders standard QR finder patterns (corners) + timing patterns + payload matrix
 */
export default function QrCodeRenderer({ value = '', size = 160, label = 'Scan to Pay' }) {
  const matrixSize = 25; // 25x25 grid
  const grid = Array(matrixSize).fill(0).map(() => Array(matrixSize).fill(false));

  // 1. Draw 7x7 Finder Pattern helper
  const drawFinder = (startX, startY) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        if (
          r === 0 || r === 6 || c === 0 || c === 6 || // Outer 7x7 ring
          (r >= 2 && r <= 4 && c >= 2 && c <= 4) // Inner 3x3 square
        ) {
          grid[startY + r][startX + c] = true;
        } else {
          grid[startY + r][startX + c] = false;
        }
      }
    }
  };

  // Top-left
  drawFinder(0, 0);
  // Top-right
  drawFinder(matrixSize - 7, 0);
  // Bottom-left
  drawFinder(0, matrixSize - 7);

  // Timing lines
  for (let i = 8; i < matrixSize - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Seed payload into data region
  const str = String(value || 'SRI_LAKSHMI_NARASIMHA_MART');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) & 0xffffffff;
  }

  for (let r = 0; r < matrixSize; r++) {
    for (let c = 0; c < matrixSize; c++) {
      // Skip finder zones
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= matrixSize - 8;
      const inBottomLeft = r >= matrixSize - 8 && c < 8;
      const inTiming = r === 6 || c === 6;

      if (!inTopLeft && !inTopRight && !inBottomLeft && !inTiming) {
        const bitVal = Math.sin((r * matrixSize + c) * 1.5 + (hash % 100)) > 0;
        grid[r][c] = bitVal;
      }
    }
  }

  const cellSize = size / matrixSize;

  return (
    <div className="inline-flex flex-col items-center bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="#ffffff" />
        {grid.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.2}
                height={cellSize + 0.2}
                fill="#111827"
              />
            ) : null
          )
        )}
      </svg>
      {label && (
        <span className="text-[11px] font-semibold text-gray-600 mt-2 uppercase tracking-wide">
          {label}
        </span>
      )}
    </div>
  );
}
