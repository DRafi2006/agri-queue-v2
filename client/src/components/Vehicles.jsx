import { Tractor } from './Scenes';

const Wheel = ({ x, r = 15 }) => <g><circle cx={x} cy="96" r={r} fill="#2B2620" /><circle cx={x} cy="96" r={r * 0.5} fill="#D9D2BF" /></g>;
const Cab = ({ x, c }) => <g><path d={`M${x} 92V44h30l22 24v24Z`} fill={c} /><path d={`M${x + 8} 51h19l15 17h-34Z`} fill="#CFE4E6" /><rect x={x + 44} y="76" width="8" height="7" rx="2" fill="#FFE1A0" /></g>;
const Sacks = ({ x, y, n }) => <g fill="#CFA364" stroke="#A5763A">{Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * 27} y={y} width="26" height="18" rx="8" />)}</g>;

export const VEHICLES = [
  { id: 'pickup', name: 'Small Pickup Truck', price: 500, tags: ['cap1', 'fast'], art: <><path d="M42 66h112v26H42Z" fill="#2F6F9E" /><Sacks x={48} y={48} n={4} /><Cab x={154} c="#3B84B8" /><Wheel x={78} /><Wheel x={178} /></> },
  { id: 'medium', name: 'Medium Cargo Truck', price: 1200, tags: ['cap5', 'covered'], art: <><path d="M14 38q72-24 142 0v54H14Z" fill="#D99A2B" /><path d="M40 31v61M72 27v65M104 27v65M134 31v61" stroke="#B87A17" strokeWidth="3" /><Cab x={160} c="#C8472B" /><Wheel x={44} r={16} /><Wheel x={82} r={16} /><Wheel x={184} r={16} /></> },
  { id: 'tractor', name: 'Farm Tractor with Trailer', price: 800, tags: ['local', 'rough'], art: <Tractor /> },
  { id: 'cold', name: 'Heavy Cold Storage Truck', price: 2500, tags: ['cold', 'long'], art: <><rect x="6" y="18" width="152" height="74" rx="5" fill="#EEF3F2" /><path d="M6 72h152v8H6Z" fill="#3D7EA6" /><path d="M82 30v32M68 38l28 16M96 38 68 54" stroke="#3D7EA6" strokeWidth="4" strokeLinecap="round" /><Cab x={164} c="#17543F" /><Wheel x={34} r={16} /><Wheel x={72} r={16} /><Wheel x={188} r={16} /></> },
];
export const VehicleArt = ({ id }) => <svg viewBox="0 0 250 116" aria-hidden="true">{VEHICLES.find((v) => v.id === id)?.art}</svg>;
