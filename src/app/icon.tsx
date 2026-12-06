import { ImageResponse } from 'next/og';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#09090b',
          borderRadius: 112,
        }}
      >
        <div
          style={{
            width: 300,
            height: 300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 64,
            backgroundColor: 'rgba(16, 185, 129, 0.14)',
            border: '8px solid rgba(52, 211, 153, 0.85)',
            color: '#34d399',
            fontSize: 132,
            fontWeight: 700,
          }}
        >
          KÚ
        </div>
      </div>
    ),
    { ...size }
  );
}
