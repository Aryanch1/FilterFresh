import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * FilterFresh mark: a deep teal schematic tile with a mint filter
 * frame, pleated lines, airflow arrows and an amber gauge dot.
 * The gauge ring doubles as the pull to refresh motif (the ring
 * fills as air flows through).
 */
export function FilterMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const clamped = Math.max(0, Math.min(1, fill));
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.tealDeep} />
      <Rect x={14} y={12} width={36} height={40} rx={6} fill="none" stroke={palette.mint} strokeWidth={3} />
      <Path d="M22 16v32M30 16v32M38 16v32M46 16v32" stroke={palette.mint} strokeWidth={2} opacity={0.35 + clamped * 0.65} />
      <Path d="M8 26h10M8 38h10" stroke={palette.amberBright} strokeWidth={3} strokeLinecap="round" />
      <Path d="M15 22l4 4-4 4M15 34l4 4-4 4" fill="none" stroke={palette.amberBright} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={50} cy={14} r={4} fill={palette.amberBright} />
    </Svg>
  );
}
