/* Small drawn crops, so a farmer can choose by picture without reading. 64 x 64 grid. */
const stem = { fill: 'none', stroke: '#4E8A3A', strokeWidth: 3, strokeLinecap: 'round' };
const leaf = (d, c = '#6FA544') => <path d={d} fill={c} />;

const grainHead = (color, n = 5) => (
  <>
    <path d="M32 58V20" {...stem} />
    {Array.from({ length: n }, (_, i) => (
      <g key={i} fill={color}>
        <ellipse cx="25" cy={20 + i * 6.5} rx="4" ry="6.5" transform={`rotate(-32 25 ${20 + i * 6.5})`} />
        <ellipse cx="39" cy={20 + i * 6.5} rx="4" ry="6.5" transform={`rotate(32 39 ${20 + i * 6.5})`} />
      </g>
    ))}
    <ellipse cx="32" cy="12" rx="4" ry="7" fill={color} />
  </>
);

const ART = {
  Wheat: grainHead('#E3A32B'),
  Rice: (
    <>
      <path d="M22 58C22 34 26 16 48 12M22 58C20 44 16 34 8 30" {...stem} />
      {[[48, 14], [42, 17], [51, 21], [36, 21], [45, 25], [31, 27], [39, 31], [28, 35]].map(([x, y]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="3" ry="5.5" fill="#E9D28A" stroke="#C9A646" transform={`rotate(24 ${x} ${y})`} />
      ))}
    </>
  ),
  Maize: (
    <>
      <rect x="22" y="8" width="20" height="44" rx="10" fill="#F6C23C" />
      <path d="M22 18h20M22 26h20M22 34h20M29 9v40M35.500 9v40" stroke="#D99A1C" strokeWidth="1.6" />
      {leaf('M32 60C14 56 10 38 16 24c6 8 12 18 16 36Z', '#5E9A3C')}
      {leaf('M32 60c18-4 22-22 16-36-6 8-12 18-16 36Z')}
    </>
  ),
  Cotton: (
    <>
      <path d="M32 60V40" {...stem} stroke="#7A5A36" />
      <g fill="#fff" stroke="#D8CFB8" strokeWidth="1.5"><circle cx="22" cy="28" r="11" /><circle cx="42" cy="28" r="11" /><circle cx="32" cy="18" r="11" /><circle cx="32" cy="33" r="10" /></g>
      <path d="M32 46c-8 0-14-5-16-11 6 1 10 2 16 11 6-9 10-10 16-11-2 6-8 11-16 11Z" fill="#8A6238" />
    </>
  ),
  Groundnut: (
    <>
      <path d="M20 12c10-6 18 2 17 10-1 6 1 8 6 12 9 7 7 20-4 22-11 2-17-7-16-15 1-6-2-8-6-12-6-6-4-14 3-17Z" fill="#D9A35C" />
      <path d="M22 18l8 4M20 26l10 2M28 40l12-3M28 48l14-2" stroke="#A97435" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  Sugarcane: (
    <>
      {[[18, '#8DB04A'], [29, '#A3C25A'], [40, '#8DB04A']].map(([x, c]) => (
        <g key={x}><rect x={x} y="16" width="8" height="44" rx="3" fill={c} /><path d={`M${x} 28h8M${x} 40h8M${x} 51h8`} stroke="#5E7F28" strokeWidth="2.5" /></g>
      ))}
      {leaf('M22 18C16 8 10 6 4 8c8 2 12 6 18 10Z')}{leaf('M33 18c0-8 2-12 8-16-2 8-3 12-8 16Z')}{leaf('M44 18c6-8 10-10 16-8-7 1-11 4-16 8Z')}
    </>
  ),
  Turmeric: (
    <>
      <path d="M12 40c-2-8 6-12 12-9 3-8 13-8 14 0 8-4 17 1 15 9-2 7-9 8-14 6-3 9-14 9-16 1-5 2-10-1-11-7Z" fill="#E48A1B" />
      <path d="M20 34l3 9M33 30l1 12M45 34l-3 8" stroke="#B4620B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="38" cy="50" r="4" fill="#FFC24A" />{leaf('M30 27C22 18 24 8 32 4c4 8 4 16-2 23Z')}
    </>
  ),
  Jowar: (
    <>
      <path d="M32 60V34" {...stem} />{leaf('M32 54c10-2 16-8 18-16-10 2-16 8-18 16Z')}
      <g fill="#D9824A">{[[32, 8], [26, 13], [38, 13], [32, 16], [22, 20], [42, 20], [28, 22], [36, 22], [24, 28], [40, 28], [32, 29], [28, 34], [36, 34]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.6" stroke="#B4602B" strokeWidth=".8" />)}</g>
    </>
  ),
  Soybean: (
    <>
      <path d="M10 44C8 24 28 8 52 12c4 22-14 40-42 32Z" fill="#8DB04A" />
      <g fill="#EBD9A0" stroke="#B99F55"><circle cx="22" cy="36" r="6" /><circle cx="32" cy="27" r="6" /><circle cx="42" cy="19" r="5.5" /></g>
    </>
  ),
  Mustard: (
    <>
      <path d="M32 60V28M32 44l-12-12M32 40l12-10" {...stem} />
      {[[32, 18], [17, 28], [47, 26]].map(([x, y]) => (
        <g key={x} fill="#F7CB2D"><circle cx={x - 5} cy={y} r="5" /><circle cx={x + 5} cy={y} r="5" /><circle cx={x} cy={y - 5} r="5" /><circle cx={x} cy={y + 5} r="5" /><circle cx={x} cy={y} r="3" fill="#C98A12" /></g>
      ))}
    </>
  ),
  Chilli: (
    <>
      <path d="M40 16c10 14 2 36-26 42 14-10 14-22 14-34 0-8 8-12 12-8Z" fill="#CF3A26" />
      <path d="M32 18c2-6 6-8 10-4 0-4 2-8 6-10" fill="none" stroke="#4E8A3A" strokeWidth="4.500" strokeLinecap="round" />
    </>
  ),
  Onion: (
    <>
      <path d="M32 14c3 10 22 14 22 28 0 10-10 16-22 16S10 52 10 42c0-14 19-18 22-28Z" fill="#B24A6E" />
      <path d="M32 18c-10 12-14 26-6 39M32 18c10 12 14 26 6 39" fill="none" stroke="#E3A3B8" strokeWidth="2" />
      <path d="M32 16c-1-6-4-9-8-10M32 16c1-6 4-9 8-10" {...stem} />
    </>
  ),
  Ragi: (
    <>
      <path d="M32 60V34" {...stem} />
      <g fill="none" stroke="#8F4B2E" strokeWidth="7" strokeLinecap="round"><path d="M32 34C30 22 22 14 14 16" /><path d="M32 34c-2-12-2-20 0-26" /><path d="M32 34c2-12 10-20 18-18" /></g>
      {leaf('M32 56c-10-2-16-8-18-16 10 2 16 8 18 16Z')}
    </>
  ),
  Jute: (
    <>
      <path d="M22 60V14M32 60V8M42 60V14" {...stem} stroke="#A98B4C" strokeWidth="4" />
      {leaf('M22 26C14 24 8 18 8 10c8 2 13 8 14 16Z')}{leaf('M42 26c8-2 14-8 14-16-8 2-13 8-14 16Z')}{leaf('M32 24c-8-4-8-14 0-20 8 6 8 16 0 20Z', '#5E9A3C')}
    </>
  ),
  Pulse: (
    <>
      <g stroke="#5B4A22" strokeWidth="1.2"><ellipse cx="22" cy="40" rx="9" ry="7" fill="#6D8F3A" /><ellipse cx="42" cy="42" rx="9" ry="7" fill="#C76B2E" /><ellipse cx="32" cy="28" rx="9" ry="7" fill="#4A4436" /><ellipse cx="32" cy="52" rx="9" ry="6" fill="#DDA13A" /></g>
      {leaf('M34 20c0-8 6-14 14-14 0 8-6 14-14 14Z')}
    </>
  ),
  Tomato: (
    <>
      <circle cx="32" cy="37" r="21" fill="#D8432B" /><path d="M20 30c3-5 7-7 11-7" stroke="#F39A84" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M32 20l-10-4 7-3 3-8 3 8 7 3Z" fill="#4E8A3A" />
    </>
  ),
};

const MATCH = [
  [/rice|paddy|basmati/i, 'Rice'], [/wheat/i, 'Wheat'], [/maize|corn/i, 'Maize'], [/cotton/i, 'Cotton'], [/ground|peanut/i, 'Groundnut'],
  [/sugar/i, 'Sugarcane'], [/turmeric/i, 'Turmeric'], [/jowar|sorghum|bajra|millet/i, 'Jowar'], [/soy/i, 'Soybean'], [/mustard|sunflower/i, 'Mustard'],
  [/chill/i, 'Chilli'], [/onion/i, 'Onion'], [/ragi/i, 'Ragi'], [/jute/i, 'Jute'], [/gram|tur|pulse|dal|chana|moong|urad|pea/i, 'Pulse'], [/tomato/i, 'Tomato'],
];

export default function CropArt({ crop = '', size = 56, className = '' }) {
  const key = MATCH.find(([re]) => re.test(crop))?.[1];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      {ART[key] || (
        <>
          <path d="M32 58V28" {...stem} />{leaf('M32 40C16 40 10 30 10 18c14 0 22 8 22 22Z')}{leaf('M32 32c0-14 8-20 22-20 0 14-8 20-22 20Z', '#8DB04A')}
        </>
      )}
    </svg>
  );
}
