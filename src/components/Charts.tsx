import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, G, Rect, Line, Text as SvgText } from 'react-native-svg';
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

export type CashPoint = { label: string; inc: number; exp: number; projected?: boolean };

const kBRL = (v: number) => `${(v / 1000).toFixed(1).replace('.', ',')}k`;

/**
 * Gráfico de caixa detalhado: barras de Entradas × Saídas, linha de Resultado
 * (lucro) e faixa de Projeção (tracejada) para os meses futuros.
 */
export function CashflowChart({ data, height = 200 }: { data: CashPoint[]; height?: number }) {
  const { c } = useTheme();
  const W = 340;
  const H = height;
  const padX = 12;
  const padTop = 26;
  const padBottom = 24;
  const n = Math.max(1, data.length);

  const results = data.map((d) => d.inc - d.exp);
  const domainMax = Math.max(1, ...data.map((d) => Math.max(d.inc, d.exp)));
  const domainMin = Math.min(0, ...results);
  const span = domainMax - domainMin || 1;
  const plotH = H - padTop - padBottom;
  const gy = (v: number) => padTop + ((domainMax - v) / span) * plotH;
  const y0 = gy(0);
  const slot = (W - 2 * padX) / n;
  const cx = (i: number) => padX + slot * (i + 0.5);
  const groupW = Math.min(40, slot * 0.64);
  const barW = groupW / 2 - 1.2;

  const firstProj = data.findIndex((d) => d.projected);
  const realIdx = data.map((_, i) => i).filter((i) => !data[i].projected);
  const projIdx = data.map((_, i) => i).filter((i) => data[i].projected);
  const junction = firstProj > 0 ? [firstProj - 1] : [];
  const pt = (i: number) => `${cx(i).toFixed(1)} ${gy(results[i]).toFixed(1)}`;
  const lineReal = realIdx.map((i, k) => `${k ? 'L' : 'M'}${pt(i)}`).join(' ');
  const lineProj = [...junction, ...projIdx].map((i, k) => `${k ? 'L' : 'M'}${pt(i)}`).join(' ');

  const showValues = n <= 7;

  return (
    <View>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* grade: topo (máx) e base (zero) */}
        <Line x1={padX} y1={padTop} x2={W - padX} y2={padTop} stroke={c.line} strokeWidth={1} strokeDasharray="2 4" />
        <Line x1={padX} y1={y0} x2={W - padX} y2={y0} stroke={c.line} strokeWidth={1.2} />
        <SvgText x={padX} y={padTop - 6} fill={c.muted2} fontSize={8.5} fontFamily={font.bodyBold}>{`R$ ${kBRL(domainMax)}`}</SvgText>

        {/* divisor da projeção */}
        {firstProj >= 0 ? (
          <G>
            <Line x1={padX + slot * firstProj} y1={padTop - 2} x2={padX + slot * firstProj} y2={y0} stroke={c.muted2} strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />
            <SvgText x={padX + slot * firstProj + 4} y={padTop + 8} fill={c.muted2} fontSize={8.5} fontFamily={font.bodyBold}>Projeção</SvgText>
          </G>
        ) : null}

        {/* barras entradas × saídas */}
        {data.map((d, i) => {
          const center = cx(i);
          const op = d.projected ? 0.38 : 1;
          const bars = [
            { v: d.inc, x: center - 1.2 - barW, color: c.good },
            { v: d.exp, x: center + 1.2, color: c.bad },
          ];
          return (
            <G key={i}>
              {bars.map((b, bi) => {
                const y = gy(b.v);
                const h = Math.max(1, y0 - y);
                return (
                  <Rect
                    key={bi}
                    x={b.x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={3}
                    fill={b.color}
                    fillOpacity={op}
                    stroke={d.projected ? b.color : undefined}
                    strokeWidth={d.projected ? 1 : 0}
                    strokeDasharray={d.projected ? '2 2' : undefined}
                  />
                );
              })}
            </G>
          );
        })}

        {/* linha de resultado (lucro) */}
        <Path d={lineReal} fill="none" stroke={c.primary} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
        {lineProj ? (
          <Path d={lineProj} fill="none" stroke={c.primary} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 4" opacity={0.75} />
        ) : null}
        {data.map((d, i) => (
          <Circle key={i} cx={cx(i)} cy={gy(results[i])} r={d.projected ? 2.8 : 3.2} fill={d.projected ? c.surface : c.primary} stroke={c.primary} strokeWidth={1.6} />
        ))}

        {/* rótulos do resultado */}
        {showValues
          ? data.map((d, i) => (
              <SvgText key={i} x={cx(i)} y={gy(results[i]) - 7} fill={c.primary} fontSize={8.5} fontFamily={font.bodyBold} textAnchor="middle" opacity={d.projected ? 0.75 : 1}>
                {kBRL(results[i])}
              </SvgText>
            ))
          : null}
      </Svg>

      {/* rótulos de mês */}
      <View style={{ flexDirection: 'row', paddingHorizontal: padX }}>
        {data.map((d, i) => (
          <Text
            key={i}
            numberOfLines={1}
            style={{ flex: 1, textAlign: 'center', fontSize: n > 8 ? 8 : 9.5, color: d.projected ? c.primary : c.muted2, fontFamily: font.bodyBold }}
          >
            {d.label}
          </Text>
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
