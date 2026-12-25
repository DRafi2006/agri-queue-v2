/* The mark: a token slip with a sprouting ear of grain as its perforation. */
export default function Logo({ size = 40 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      <path d="M10 4h28a6 6 0 0 1 6 6v9a5 5 0 0 0 0 10v9a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6v-9a5 5 0 0 0 0-10v-9a6 6 0 0 1 6-6Z" fill="#0F3D2E" />
      <path d="M24 39V20" stroke="#F5AE2B" strokeWidth="2.600" strokeLinecap="round" />
      <g fill="#F5AE2B">
        <ellipse cx="24" cy="11.500" rx="2.800" ry="4.500" />
        {[18, 24.5, 31].map((y) => (
          <g key={y}>
            <ellipse cx="18.800" cy={y} rx="2.700" ry="4.600" transform={`rotate(-36 18.800 ${y})`} />
            <ellipse cx="29.200" cy={y} rx="2.700" ry="4.600" transform={`rotate(36 29.200 ${y})`} />
          </g>
        ))}
      </g>
    </svg>
  );
}
