import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

/**
 * Símbolo de frota do Trackwise — caminhão de entrega com linhas de velocidade.
 * Traçado (stroke) que herda a cor via prop `color` (usa currentColor no app).
 */
export function TruckIcon({ size = 24, color = '#0B1E3F', strokeWidth = 2.2 }: { size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 52 34" fill="none">
      {/* linhas de velocidade */}
      <Path d="M2 11 H16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M6 17 H20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <Path d="M2 23 H14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      {/* baú de carga */}
      <Path
        d="M20 7 H34 V25 H20 Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* cabine */}
      <Path
        d="M34 13 H41 C45 13 48 16 48 20 V25 H34"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* rodas */}
      <Circle cx="26" cy="27" r="3.2" stroke={color} strokeWidth={strokeWidth} />
      <Circle cx="41" cy="27" r="3.2" stroke={color} strokeWidth={strokeWidth} />
    </Svg>
  );
}
