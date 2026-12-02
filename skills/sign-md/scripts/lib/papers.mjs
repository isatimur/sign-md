// Sheet sizes in millimetres, portrait. Landscape swaps width and height.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4' },
  a3: { w: 297, h: 420, label: 'A3' },
  a2: { w: 420, h: 594, label: 'A2' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
  tabloid: { w: 279.4, h: 431.8, label: 'Tabloid' },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a4';
export const ORIENTATIONS = ['portrait', 'landscape'];

/** The sheet for a size and orientation: { w, h, label } in millimetres. */
export function sheet(size, orientation = 'portrait') {
  const p = PAPERS[size];
  if (!p) throw new Error(`unknown size "${size}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (!ORIENTATIONS.includes(orientation)) throw new Error(`unknown orientation "${orientation}"; use portrait or landscape`);
  return orientation === 'landscape'
    ? { w: p.h, h: p.w, label: `${p.label} landscape`, size, orientation }
    : { w: p.w, h: p.h, label: `${p.label} portrait`, size, orientation };
}
