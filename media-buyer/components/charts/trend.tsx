'use client';

/**
 * Trend charts (Recharts). One measure per chart — never dual-axis; the
 * overview composes two singles side by side. Crosshair tooltip by default.
 */
import {
  Area, AreaChart, CartesianGrid, Line, LineChart, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { money, shortDate } from '@/lib/format';

export interface TrendPoint {
  date: string;
  spendCents: number;
  roas: number | null;
  purchases: number;
}

const AXIS = { stroke: 'transparent', tick: { fill: '#5f5f6a', fontSize: 10 }, tickLine: false } as const;

/** Short axis money: $840, $1.2k — never wider than ~5 chars. */
function axisMoney(cents: number): string {
  const v = cents / 100;
  if (Math.abs(v) >= 1000) return `$${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `$${Math.round(v)}`;
}
const GRID = { stroke: 'var(--grid)', strokeDasharray: '0', vertical: false } as const;

function ChartTooltip({
  active, payload, label, format,
}: {
  active?: boolean;
  payload?: { value: number | string | null }[];
  label?: string;
  format: (v: number) => string;
}) {
  if (!active || !payload?.length || payload[0].value == null) return null;
  return (
    <div className="rounded-md border border-surface-border bg-surface-overlay px-2.5 py-1.5 shadow-xl">
      <div className="text-2xs text-ink-faint">{shortDate(String(label))}</div>
      <div className="tnum text-xs font-medium text-ink">{format(Number(payload[0].value))}</div>
    </div>
  );
}

export function SpendTrend({ data, height = 180 }: { data: TrendPoint[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.25} />
            <stop offset="100%" stopColor="var(--series-1)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="date" {...AXIS} tickFormatter={shortDate} minTickGap={40} />
        <YAxis {...AXIS} tickFormatter={axisMoney} width={44} />
        <Tooltip
          content={<ChartTooltip format={(v) => money(v)} />}
          cursor={{ stroke: '#34343e', strokeWidth: 1 }}
        />
        <Area
          type="monotone" dataKey="spendCents" stroke="var(--series-1)" strokeWidth={2}
          fill="url(#spendFill)" dot={false}
          activeDot={{ r: 4, fill: 'var(--series-1)', stroke: '#101014', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function RoasTrend({ data, target, height = 180 }: { data: TrendPoint[]; target: number; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid {...GRID} />
        <XAxis dataKey="date" {...AXIS} tickFormatter={shortDate} minTickGap={40} />
        <YAxis {...AXIS} tickFormatter={(v: number) => `${v.toFixed(1)}×`} width={40} />
        <Tooltip
          content={<ChartTooltip format={(v) => `${v.toFixed(2)}× ROAS`} />}
          cursor={{ stroke: '#34343e', strokeWidth: 1 }}
        />
        {/* target reference — labeled, so meaning never rides on color alone */}
        <ReferenceLine
          y={target} stroke="#5f5f6a" strokeDasharray="4 4"
          label={{ value: `target ${target}×`, position: 'insideTopRight', fill: '#5f5f6a', fontSize: 10 }}
        />
        <Line
          type="monotone" dataKey="roas" stroke="var(--series-2)" strokeWidth={2}
          dot={false} connectNulls
          activeDot={{ r: 4, fill: 'var(--series-2)', stroke: '#101014', strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
