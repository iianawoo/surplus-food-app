import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

// bread with sun rays, same drawing as the app icon
const RAYS = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI + ((i + 0.5) * Math.PI) / 13;
  const r2 = i % 2 === 0 ? 98 : 84;
  return { x1: 100 + 58 * Math.cos(a), y1: 100 + 58 * Math.sin(a), x2: 100 + r2 * Math.cos(a), y2: 100 + r2 * Math.sin(a) };
});

const CUTS = [[60, 70, 78, 96], [90, 62, 106, 92], [120, 64, 136, 94]];

export function BrandMark({ width = 120 }: { width?: number }) {
  return (
    <Svg width={width} height={width * 0.66} viewBox="0 0 200 132">
      <Defs>
        <LinearGradient id="crust" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7B95A" />
          <Stop offset="1" stopColor="#E07F24" />
        </LinearGradient>
      </Defs>
      {RAYS.map((r, i) => (
        <Line key={i} {...r} stroke="#F2B33D" strokeWidth={5} strokeLinecap="round" />
      ))}
      <Path
        d="M28 104 C28 70 58 54 100 54 C142 54 172 70 172 104 C172 117 163 124 150 124 L50 124 C37 124 28 117 28 104 Z"
        fill="url(#crust)" stroke="#5E240F" strokeWidth={6} strokeLinejoin="round"
      />
      <Path d="M40 112 C60 118 140 118 160 112" stroke="#C96A1C" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />
      {CUTS.map(([x1, y1, x2, y2], i) => (
        <Path key={`c${i}`} d={`M${x1} ${y1} Q${x1 + 12} ${y1 + 10} ${x2} ${y2}`}
              stroke="#5E240F" strokeWidth={10} fill="none" strokeLinecap="round" />
      ))}
      {CUTS.map(([x1, y1, x2, y2], i) => (
        <Path key={`h${i}`} d={`M${x1 + 2} ${y1 + 3} Q${x1 + 12} ${y1 + 11} ${x2 - 1} ${y2 - 4}`}
              stroke="#FCE3B0" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      ))}
    </Svg>
  );
}
