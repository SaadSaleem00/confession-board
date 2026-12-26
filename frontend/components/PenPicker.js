const OUTLINE = { stroke: '#26121a', strokeWidth: 1.6, strokeLinejoin: 'round' };

const PENS = [
  {
    id: 'biro',
    name: 'Biro',
    art: (
      <>
        <path d="M11 24h12v50H11z" fill="#dfeaf2" {...OUTLINE} />
        <path d="M15.500 24h3v50h-3z" fill="#1b349b" />
        <path d="M11 24l4.500-15h3L23 24z" fill="#e8b64c" {...OUTLINE} />
        <path d="M17 9V4" stroke="#26121a" strokeWidth="2" strokeLinecap="round" />
        <path d="M10 74h14v5H10z" fill="#1b349b" {...OUTLINE} />
      </>
    ),
  },
  {
    id: 'marker',
    name: 'Marker',
    art: (
      <>
        <path d="M8 30h18v49H8z" fill="#f4f1ec" {...OUTLINE} />
        <path d="M8 44h18v20H8z" fill="#c4213c" />
        <path d="M10 18h14l2 12H8z" fill="#17130f" {...OUTLINE} />
        <path d="M13 18V9l8-5v14z" fill="#3b342e" {...OUTLINE} />
      </>
    ),
  },
  {
    id: 'lipstick',
    name: 'Lipstick',
    art: (
      <>
        <path d="M11 34V14c0-2 8-10 12-10v30z" fill="#c1113f" {...OUTLINE} />
        <path d="M9 32h16v16H9z" fill="#e8b64c" {...OUTLINE} />
        <path d="M6 48h22v31H6z" fill="#26121a" {...OUTLINE} />
        <path d="M10 53v21" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".55" />
      </>
    ),
  },
  {
    id: 'pencil',
    name: 'Pencil',
    art: (
      <>
        <path d="M11 26h12v44H11z" fill="#f2b32c" {...OUTLINE} />
        <path d="M15 26v44M19 26v44" stroke="#c98a12" strokeWidth="1.400" />
        <path d="M11 26l6-22 6 22z" fill="#f3dcb8" {...OUTLINE} />
        <path d="M15.200 11L17 4l1.800 7z" fill="#26121a" />
        <path d="M11 70h12v9H11z" fill="#ef9a9a" {...OUTLINE} />
      </>
    ),
  },
];

export default function PenPicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Pick a pen</legend>
      <div className="pens">
        {PENS.map(({ id, name, art }) => (
          <label key={id}>
            <input type="radio" name="pen" value={id} checked={value === id} onChange={() => onChange(id)} />
            <svg viewBox="0 0 34 82" aria-hidden="true">{art}</svg>
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
