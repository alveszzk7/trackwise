import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, G, Rect } from 'react-native-svg';
import { useTheme, font } from '@/theme/ThemeContext';

/** Anel de progresso (nota do motorista). Renderiza só o anel — o número é sobreposto pelo chamador. */
export function RingProgress({ value, size = 64, stroke = 7, color }: { value: number; size?: number; stroke?: number; color: string }) {
  const { c } = useTheme();
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const off = circ * (1 - Math.max(0, Math.min(100, value)) / 100);
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={cx} cy={cy} r={r} stroke={c.surface2} strokeWidth={stroke} fill="none" />
      <Circle cx={cx} cy={cy} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={off} transform={`rotate(-90 ${cx} ${cy})`} />
    </Svg>
  );
}

/** Minigráfico (sparkline) de área — usado em cards de resumo. */
export function Sparkline({ values, color, width = 96, height = 36, fillOpacity = 0.18 }: { values: number[]; color?: string; width?: number; height?: number; fillOpacity?: number }) {
  const { c } = useTheme();
  const stroke = color || c.primary;
  const n = values.length;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const gx = (i: number) => (i * width) / (n - 1);
  const gy = (v: number) => height - 2 - ((v - min) / range) * (height - 4);
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${gx(i).toFixed(1)} ${gy(v).toFixed(1)}`).join(' ');
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <Path d={area} fill={stroke} fillOpacity={fillOpacity} />
      <Path d={line} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={gx(n - 1)} cy={gy(values[n - 1])} r={2.6} fill={stroke} />
    </Svg>
  );
}

/** Gráfico de barras (ex.: km rodados por dia na semana). Destaca a maior barra. */
export function BarChart({ labels, values }: { labels: string[]; values: number[] }) {
  const { c } = useTheme();
  const W = 320;
  const H = 128;
  const pad = 6;
  const n = values.length;
  const max = Math.max(...values) * 1.15 || 1;
  const peak = Math.max(...values);
  const slot = (W - 2 * pad) / n;
  const bw = slot * 0.5;
  return (
    <View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {values.map((v, i) => {
          const h = (v / max) * (H - 2 * pad);
          const x = pad + i * slot + (slot - bw) / 2;
          const y = H - pad - h;
          const isPeak = v === peak;
          return <Rect key={i} x={x} y={y} width={bw} height={h} rx={4} fill={c.primary} fillOpacity={isPeak ? 1 : 0.28} />;
        })}
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, paddingTop: 4 }}>
        {labels.map((l, i) => (
          <Text key={i} style={{ fontSize: 10, color: c.muted2, fontFamily: font.bodyBold, flex: 1, textAlign: 'center' }}>{l}</Text>
        ))}
      </View>
    </View>
  );
}

/** Gráfico de fluxo de caixa (área de entradas + linha de saídas). */
export function CashflowChart({ inc, exp, labels }: { inc: number[]; exp: number[]; labels: string[] }) {
  const { c } = useTheme();
  const W = 320;
  const H = 132;
  const pad = 6;
  const n = inc.length;
  const max = Math.max(...inc, ...exp) * 1.1;
  const gx = (i: number) => pad + i * ((W - 2 * pad) / (n - 1));
  const gy = (v: number) => H - pad - (v / max) * (H - 2 * pad);
  const line = (a: number[]) => a.map((v, i) => `${i ? 'L' : 'M'}${gx(i).toFixed(1)} ${gy(v).toFixed(1)}`).join(' ');
  const area = `${line(inc)} L${gx(n - 1)} ${H - pad} L${gx(0)} ${H - pad} Z`;

  return (
    <View>
      <Svg width="100%" height={132} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.primary} stopOpacity={0.35} />
            <Stop offset="1" stopColor={c.primary} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={area} fill="url(#fill)" />
        <Path d={line(exp)} fill="none" stroke={c.amber} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 5" />
        <Path d={line(inc)} fill="none" stroke={c.primary} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx={gx(n - 1)} cy={gy(inc[n - 1])} r={4} fill={c.primary} stroke="#fff" strokeWidth={1.5} />
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, paddingTop: 2 }}>
        {labels.map((l, i) => (
          <Text key={i} style={{ fontSize: 10, color: c.muted2, fontFamily: font.bodyBold }}>{l}</Text>
        ))}
      </View>
    </View>
  );
}

/** Rosca de despesas por categoria. */
export function Donut({ data, centerTop, centerBottom }: { data: { pct: number; color: string }[]; centerTop: string; centerBottom: string }) {
  const { c } = useTheme();
  let offset = 25;
  return (
    <Svg width={112} height={112} viewBox="0 0 42 42">
      <Circle cx={21} cy={21} r={15.9} fill="none" stroke={c.surface2} strokeWidth={6} />
      {data.map((seg, i) => {
        const el = (
          <Circle
            key={i}
            cx={21}
            cy={21}
            r={15.9}
            fill="none"
            stroke={seg.color}
            strokeWidth={6}
            strokeDasharray={`${seg.pct} ${100 - seg.pct}`}
            strokeDashoffset={offset}
          />
        );
        offset -= seg.pct;
        return el;
      })}
      <G>
        {/* rótulos centrais via <Text> nativo por cima seria ideal;
            aqui mantemos simples para o SVG. */}
      </G>
    </Svg>
  );
}

/** Barras de sinal M2M (0..4). */
export function SignalBars({ level }: { level: number }) {
  const { c } = useTheme();
  const heights = [5, 8, 11, 14];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 14 }}>
      {heights.map((h, i) => (
        <View key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: i < level ? c.good : c.line }} />
      ))}
    </View>
  );
}
