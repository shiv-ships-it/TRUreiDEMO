/* Authored line illustrations for the rental-type cards. One stroke, tints of the accent. */
const S = { fill: 'none', stroke: 'var(--accent)', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

function Townhomes() {
  return (
    <g {...S}>
      <path d="M8 84h144" />
      <path d="M16 84V44h42v40M58 84V44h42v40M100 84V44h42v40" />
      <path d="M12 46 37 24l25 22M54 46l25-22 25 22M96 46l25-22 25 22" />
      <path d="M28 84V68h18v16M70 84V68h18v16M112 84V68h18v16" />
      <path d="M24 54h8v8h-8zM42 54h8v8h-8zM66 54h8v8h-8zM84 54h8v8h-8zM108 54h8v8h-8zM126 54h8v8h-8z" fill="var(--tint-2)" />
    </g>
  )
}

function Cabin() {
  return (
    <g {...S}>
      <path d="M8 84h144" />
      <path d="M46 84 80 16l34 68" />
      <path d="M62 84V62h36v22" />
      <path d="M80 62V84" />
      <circle cx="80" cy="44" r="7" fill="var(--tint-2)" />
      <path d="M20 84V76M20 76l-8 0 8-14 8 14zM20 62l-6 0 6-10 6 10z" />
      <path d="M140 84V76M140 76l-8 0 8-14 8 14zM140 62l-6 0 6-10 6 10z" />
    </g>
  )
}

export function RentalArt({ kind }: { kind: 'LTR' | 'STR' | 'BOTH' }) {
  return (
    <svg className="rental-art" viewBox="0 0 160 96" aria-hidden="true">
      {kind === 'LTR' && <Townhomes />}
      {kind === 'STR' && <Cabin />}
      {kind === 'BOTH' && (
        <>
          <g transform="translate(-4 8) scale(0.62)"><Townhomes /></g>
          <g transform="translate(70 8) scale(0.62)"><Cabin /></g>
        </>
      )}
    </svg>
  )
}
