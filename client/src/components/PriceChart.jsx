import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { rupees } from '../utils/format';

/* Bar for the price, one dark tick for the support price on the same scale. */
function PriceBar({ x, y, width, height, payload }) {
  if (!width) return null;
  const msp = payload.msp ? x + (width / payload.price_per_quintal) * payload.msp : null;
  const r = Math.min(4, width);
  return (
    <g>
      <path d={`M${x} ${y}h${width - r}q${r} 0 ${r} ${r}v${height - 2 * r}q0 ${r} -${r} ${r}h-${width - r}Z`} fill="#1F7A4D" />
      {msp && <rect x={msp - 1.5} y={y - 4} width="3" height={height + 8} fill="#17291F" stroke="#FFFDF7" strokeWidth="1" />}
    </g>
  );
}

function Tip({ active, payload }) {
  const { t } = useTranslation();
  const p = active && payload?.[0]?.payload;
  if (!p) return null;
  return <div className="chart-tip"><strong>{p.label}</strong>{p.mandi_name}<br />{rupees(p.price_per_quintal)}<br />{t('prices.msp')}: {p.msp ? rupees(p.msp) : t('prices.no_msp')}</div>;
}

export default function PriceChart({ data }) {
  const { t } = useTranslation();
  const rows = [...data].sort((a, b) => b.price_per_quintal - a.price_per_quintal).map((p, i) => ({ ...p, row: `${i}` }));
  return (
    <div role="img" aria-label={t('prices.compare')}>
      <ResponsiveContainer width="100%" height={rows.length * 42 + 36}>
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 74, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke="#EFE8D5" />
          <XAxis type="number" domain={[0, (max) => Math.max(max, ...rows.map((r) => r.msp || 0))]} axisLine={false} tickLine={false} tick={{ fill: '#4A5B50', fontSize: 14 }} tickCount={4} tickFormatter={(v) => rupees(v)} />
          <YAxis type="category" dataKey="row" width={124} axisLine={{ stroke: '#C9BE9C' }} tickLine={false} tick={{ fill: '#17291F', fontSize: 14 }} tickFormatter={(r) => { const l = rows[r]?.label || ''; return l.length > 17 ? `${l.slice(0, 16)}…` : l; }} interval={0} />
          <Tooltip content={<Tip />} cursor={{ fill: 'rgba(125,178,73,.14)' }} />
          <Bar dataKey="price_per_quintal" barSize={20} shape={PriceBar} animationDuration={900}>
            <LabelList dataKey="price_per_quintal" position="right" offset={10} formatter={rupees} fill="#17291F" fontSize={14} fontWeight={600} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
