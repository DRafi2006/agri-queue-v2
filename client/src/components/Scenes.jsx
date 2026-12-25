/* Hand-drawn scenes. Vector art keeps the page light on slow village connections and sharp on any screen. */

const BILLOW = 'M0 40c4-18 26-22 36-10 8-18 40-18 46 2 16-8 36 2 34 18H2C0 48 0 44 0 40Z';

export function Tractor({ body = '#C8472B', load = '#E3A32B', moving }) {
  return (
    <g>
      {/* trolley */}
      <path d="M4 58h112l-8 34H12Z" fill="#8A5A33" /><path d="M4 58h112l-2 9H6Z" fill="#A87042" />
      <g fill={load} stroke="#B98235" strokeWidth="1.500">
        <rect x="12" y="38" width="30" height="21" rx="9" /><rect x="44" y="38" width="30" height="21" rx="9" /><rect x="76" y="38" width="30" height="21" rx="9" />
        <rect x="28" y="20" width="30" height="20" rx="9" /><rect x="60" y="20" width="30" height="20" rx="9" />
      </g>
      <path d="M112 84h34" stroke="#3B2C1D" strokeWidth="6" />
      {/* cab and bonnet */}
      <path d="M144 28h44l8 34h34c8 0 12 5 12 12v18h-98Z" fill={body} />
      <path d="M152 36h30l6 26h-36Z" fill="#CFE4E6" /><path d="M140 24h54v7h-54Z" fill="#3B2C1D" /><path d="M218 62V34h6v28" fill="#3B2C1D" />
      <circle cx="166" cy="50" r="7" fill="#8A5636" /><path d="M157 46c2-9 16-9 18 0Z" fill="#F5AE2B" /><path d="M158 62c0-7 16-7 16 0Z" fill="#FFF8E7" />
      {[[34, 96, 15], [86, 96, 15], [164, 88, 25], [226, 98, 14]].map(([x, y, r]) => (
        <g key={x} className={moving ? 'wheel' : undefined}>
          <circle cx={x} cy={y} r={r} fill="#2B2620" /><circle cx={x} cy={y} r={r * 0.52} fill="#F0C04B" />
          <path d={`M${x - r * 0.45} ${y}h${r * 0.9}M${x} ${y - r * 0.45}v${r * 0.9}`} stroke="#A5731B" strokeWidth="2.500" />
        </g>
      ))}
    </g>
  );
}

function Mandi({ sign = 'MANDI' }) {
  return (
    <g>
      <path d="M-14 62 100 14l114 48Z" fill="#B4532E" /><path d="M-14 62h228v9H-14Z" fill="#8C3D20" />
      <rect x="0" y="70" width="200" height="80" fill="#F6E6C2" />
      <path d="M18 150V96a17 17 0 0 1 34 0v54ZM66 150V96a17 17 0 0 1 34 0v54ZM114 150V96a17 17 0 0 1 34 0v54ZM158 150V96a14 14 0 0 1 28 0v54Z" fill="#7B5836" />
      <rect x="54" y="36" width="92" height="26" rx="4" fill="#0F3D2E" /><text x="100" y="55" textAnchor="middle" fontSize="17" fontWeight="700" fill="#F5AE2B" letterSpacing="2">{sign}</text>
    </g>
  );
}

const Tree = ({ c = '#3F7A3E', d = '#2F6535' }) => (
  <g><path d="M-6 0c2-26 2-40 0-62h12c-2 22-2 36 0 62Z" fill="#6B4A2C" /><circle cx="-24" cy="-74" r="28" fill={d} /><circle cx="24" cy="-76" r="30" fill={d} /><circle cx="0" cy="-98" r="34" fill={c} /><circle cx="6" cy="-66" r="26" fill={c} /></g>
);

/** The farmer: marigold turban, white kurta, phone in hand. Origin at the feet; about 380 tall. */
export function Farmer() {
  return (
    <g>
      <ellipse cx="6" cy="2" rx="92" ry="11" fill="#0A2C21" opacity=".28" />
      {/* dhoti and feet */}
      <path d="M-34-8c-10 0-20 4-22 9h34v-9ZM22-8h12c10 0 18 4 20 9H22Z" fill="#7A4A2C" />
      <path d="M-46-168h92c6 60 2 112-6 164H12L0-118-12-4h-28c-8-52-12-104-6-164Z" fill="#F3E7CC" />
      <path d="M0-118-12-4h-10c0-44 6-80 22-114ZM12-4 0-118c10 26 20 60 22 114Z" fill="#DCCBA6" />
      {/* arm on the far side */}
      <path d="M-48-268c-22 14-32 58-34 104 0 10 16 12 18 2 4-30 10-52 22-70Z" fill="#E8DDC2" /><circle cx="-73" cy="-156" r="10" fill="#9A6238" />
      {/* kurta */}
      <path d="M-22-290C-46-284-56-272-56-244L-54-132c30 12 78 12 108 0l2-112c0-28-10-40-34-46Z" fill="#FFFBF0" />
      <path d="M54-132l2-112c0-28-10-40-34-46 6 40 10 100 0 164 12 0 22-2 32-6Z" fill="#EDE2C8" />
      <path d="M0-284v66" stroke="#D3C39C" strokeWidth="2.500" /><g fill="#B4532E"><circle cx="0" cy="-266" r="2.500" /><circle cx="0" cy="-250" r="2.500" /><circle cx="0" cy="-234" r="2.500" /></g>
      {/* gamcha */}
      <path d="M-26-292c-18 6-24 14-22 30l14 78 20-4-8-74c10-10 22-16 40-18l14-12c-14-8-42-8-58 0Z" fill="#C8472B" />
      <path d="M-46-240l20-3M-42-216l19-3M-38-196l20-3" stroke="#FFE2AE" strokeWidth="3" />
      {/* neck and head */}
      <path d="M-14-318h28v26c-6 12-22 12-28 0Z" fill="#84502C" />
      <path d="M-30-356c0-26 60-26 60 0 2 30-10 52-30 52s-32-22-30-52Z" fill="#9A6238" />
      <circle cx="-31" cy="-344" r="7" fill="#84502C" /><circle cx="31" cy="-344" r="7" fill="#84502C" />
      <path d="M-20-350q7-5 14 0M6-350q7-5 14 0" stroke="#3B2417" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="-12" cy="-342" r="2.800" fill="#22160F" /><circle cx="13" cy="-342" r="2.800" fill="#22160F" />
      <path d="M0-342l-4 12h7" stroke="#7A4826" strokeWidth="2.500" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-20-319c4-9 14-9 20-5 6-4 16-4 20 5-8 1-14 0-20-3-6 3-12 4-20 3Z" fill="#2B1B12" /><path d="M-8-313q8 7 16 0" stroke="#6B3A1E" strokeWidth="2.500" fill="none" strokeLinecap="round" />
      {/* turban */}
      <path d="M-36-356c-10-34 16-54 38-54s46 20 34 54c-20-12-52-12-72 0Z" fill="#F5AE2B" />
      <path d="M-37-358c14-26 44-40 72-34M-38-368c12-20 30-34 54-38M-20-362c14-18 34-24 57-18" stroke="#CF8212" strokeWidth="3.500" fill="none" strokeLinecap="round" />
      <path d="M32-372c18 0 24 14 18 32-8-4-14-12-18-32Z" fill="#E0951C" />
      {/* phone arm */}
      <path d="M44-272c22 10 30 38 28 62l-34 26-10-14 20-20-14-34Z" fill="#FFFBF0" stroke="#E3D6B6" strokeWidth="1.500" />
      <rect x="6" y="-226" width="30" height="50" rx="6" fill="#12241B" transform="rotate(-10 21 -201)" /><rect x="9.500" y="-221" width="23" height="40" rx="3" fill="#E6F0D8" transform="rotate(-10 21 -201)" />
      <path d="M14-201l6 6 10-13" stroke="#1F7A4D" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26-182c-2-10 12-16 18-8 4 8-2 16-8 16s-9-3-10-8Z" fill="#9A6238" />
    </g>
  );
}

const Sack = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-38 0c-10-24-8-58 6-76 10 6 54 6 64 0 14 18 16 52 6 76-20 6-56 6-76 0Z" fill="#CFA364" />
    <path d="M32-76c14 18 16 52 6 76-8 2-16 4-24 4 14-24 18-52 10-78Z" fill="#B58648" /><path d="M-34-76c8-14 60-14 68 0-14 10-54 10-68 0Z" fill="#F0C04B" />
    <path d="M-24-34c14 5 30 5 46 0" stroke="#A5763A" strokeWidth="3" fill="none" />
  </g>
);

const FURROWS = Array.from({ length: 23 }, (_, i) => i - 11);
const STALKS = Array.from({ length: 46 }, (_, i) => ({ x: i * 32 + ((i * 37) % 17), h: 92 + ((i * 53) % 58), d: ((i * 29) % 20) / 10 }));

/** Hero background. The four layers are separate SVGs so the page can move them at different speeds. */
export const Sky = () => (
  <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F9F1D9" /><stop offset=".42" stopColor="#FCE3A6" /><stop offset=".66" stopColor="#F9C468" /></linearGradient>
      <radialGradient id="glow"><stop offset="0" stopColor="#FFF6D5" /><stop offset="1" stopColor="#FFE9AE" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#sky)" /><circle cx="880" cy="500" r="330" fill="url(#glow)" /><circle cx="880" cy="500" r="74" fill="#FFF3C6" />
    <g fill="#FFFBEF" opacity=".75"><g className="cloud c1"><path d={BILLOW} transform="translate(180 190) scale(1.700)" /></g><g className="cloud c2"><path d={BILLOW} transform="translate(1080 150) scale(1.300)" /></g><g className="cloud c1"><path d={BILLOW} transform="translate(640 90)" /></g></g>
    <g className="birds" fill="none" stroke="#6E5A34" strokeWidth="3" strokeLinecap="round"><path d="M700 300q10-10 18 0 8-10 18 0M756 272q8-8 15 0 7-8 15 0M764 326q7-7 13 0 6-7 13 0" /></g>
  </svg>
);
export const Hills = () => (
  <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 540c160-70 300-60 460-20 180-80 340-70 500-6 170-60 330-50 480 10v376H0Z" fill="#B7C58A" />
    <path d="M0 580c220-60 420-44 640-16 260-40 520-40 800 6v330H0Z" fill="#8FB062" />
    <g transform="translate(1010 446)"><Mandi /></g>
    <g transform="translate(960 598)"><Tree /></g><g transform="translate(1268 600) scale(1.200)"><Tree /></g><g transform="translate(110 590) scale(.9)"><Tree c="#5B8F4A" d="#48793F" /></g><g transform="translate(560 580) scale(.62)"><Tree c="#5B8F4A" d="#48793F" /></g>
  </svg>
);
export const Fields = () => (
  <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><clipPath id="ground"><path d="M0 604c300-26 700-24 1440 0v296H0Z" /></clipPath></defs>
    <path d="M0 604c300-26 700-24 1440 0v296H0Z" fill="#4F9148" />
    <g clipPath="url(#ground)">{FURROWS.map((i) => <path key={i} d={`M${720 + i * 34} 560L${720 + i * 250 - 62} 900h124Z`} fill={i % 2 ? '#3B7C42' : '#6BA64E'} />)}</g>
    <path d="M0 628c420-30 900-30 1440 4v18c-520-32-1000-30-1440-4Z" fill="#D9B679" />
    <g className="drive"><g transform="translate(0 548) scale(.78)"><Tractor moving /></g></g>
  </svg>
);
export const Foreground = () => (
  <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 850c300-34 700-34 1440-6v56H0Z" fill="#17543F" />
    <g>
      {STALKS.map(({ x, h, d }) => (
        <g key={x} className="stalk" style={{ animationDelay: `-${d}s`, transformOrigin: `${x}px 900px` }}>
          <path d={`M${x} 900q4-${h / 2} 0-${h}`} stroke="#C98F22" strokeWidth="3" fill="none" />
          {[0, 9, 18, 27].map((o) => <path key={o} d={`M${x} ${900 - h + o}q-9-4-7-13 8 3 7 13q9-4 7-13-8 3-7 13`} fill="#F0B63A" />)}
        </g>
      ))}
    </g>
  </svg>
);
export const FarmerGroup = () => (
  <svg viewBox="0 0 330 440" aria-hidden="true"><Sack x={64} y={428} /><Sack x={276} y={430} s={0.9} /><Sack x={238} y={434} s={0.72} /><g transform="translate(160 428)"><Farmer /></g></svg>
);

/** One stretch of road outside the mandi, drawn twice for the before and after comparison. */
export function MandiRoad({ after }) {
  const queue = [['#C8472B', '#C49A4C'], ['#2F6F9E', '#B8934E'], ['#7A8C3A', '#C49A4C'], ['#A5522F', '#B8934E'], ['#46607A', '#C49A4C']];
  return (
    <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect width="1200" height="560" fill={after ? '#FCE3A6' : '#8496A0'} />
      {after ? <><circle cx="330" cy="190" r="120" fill="#FFF0BE" /><circle cx="330" cy="190" r="58" fill="#FFD25E" /></> : null}
      <g fill={after ? '#FFFBEF' : '#5E6F79'}>{(after ? [[620, 70, 1.3], [60, 60, 1]] : [[20, 30, 3], [330, 10, 3.4], [700, 26, 3], [960, 0, 2.6], [540, 60, 2]]).map(([x, y, s]) => <path key={x} d={BILLOW} transform={`translate(${x} ${y}) scale(${s})`} />)}</g>
      <path d="M0 370c300-50 800-50 1200-10v200H0Z" fill={after ? '#8FB062' : '#6D8064'} /><path d="M0 408c400-34 800-30 1200-6v158H0Z" fill={after ? '#5F9E4C' : '#57694F'} />
      <g transform="translate(930 258) scale(1.150)"><Mandi /></g><g transform="translate(886 430)"><Tree c={after ? undefined : '#4B6549'} d={after ? undefined : '#3E573F'} /></g>
      <path d="M0 440h1200v84H0Z" fill={after ? '#DDBB7F' : '#7F6D55'} /><path d="M0 524h1200v36H0Z" fill={after ? '#3B7C42' : '#42523D'} />
      {after ? (
        <>
          <g className="arrive"><g transform="translate(560 380)"><Tractor moving /></g></g>
          <g transform="translate(872 372)"><path d="M0 100V0" stroke="#0F3D2E" strokeWidth="6" /><rect x="-46" y="-30" width="92" height="42" rx="8" fill="#0F3D2E" /><path d="M-20-9l12 12 24-24" stroke="#F5AE2B" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
        </>
      ) : (
        <>
          {queue.map(([b, l], i) => <g key={b} transform={`translate(${-60 + i * 196} ${386 + (i % 2) * 4}) scale(.78)`}><Tractor body={b} load={l} /></g>)}
          <g className="rain" stroke="#DCE8EC" strokeWidth="2.500" strokeLinecap="round" opacity=".6">{Array.from({ length: 70 }, (_, i) => { const x = (i * 97) % 1260; const y = (i * 61) % 560; return <path key={i} d={`M${x} ${y}l-9 28M${x} ${y - 560}l-9 28`} />; })}</g>
        </>
      )}
    </svg>
  );
}
