export interface Segment {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly group: 'dome' | 'facade' | 'colonnade' | 'obelisk';
}

type Group = Segment['group'];

function seg(group: Group, x1: number, y1: number, x2: number, y2: number): Segment {
  return { x1, y1, x2, y2, group };
}

function arc(
  group: Group,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  steps: number,
): Segment[] {
  const out: Segment[] = [];
  for (let i = 0; i < steps; i += 1) {
    const a1 = from + ((to - from) * i) / steps;
    const a2 = from + ((to - from) * (i + 1)) / steps;
    out.push(
      seg(
        group,
        cx + rx * Math.cos(a1),
        cy + ry * Math.sin(a1),
        cx + rx * Math.cos(a2),
        cy + ry * Math.sin(a2),
      ),
    );
  }
  return out;
}

/** St Peter's Basilica + piazza as a hand-inked line study, all in [0,w]x[0,h]. */
export function buildSanPietroSegments(width: number, height: number): readonly Segment[] {
  const cx = width / 2;
  const s: Segment[] = [];

  // Façade: entablature, pediment, portico columns, steps
  s.push(seg('facade', cx - 0.17 * width, 0.58 * height, cx + 0.17 * width, 0.58 * height));
  s.push(seg('facade', cx - 0.19 * width, 0.62 * height, cx + 0.19 * width, 0.62 * height));
  s.push(seg('facade', cx - 0.15 * width, 0.58 * height, cx, 0.515 * height));
  s.push(seg('facade', cx, 0.515 * height, cx + 0.15 * width, 0.58 * height));
  for (let i = 0; i <= 8; i += 1) {
    const x = cx - 0.16 * width + (0.32 * width * i) / 8;
    s.push(seg('facade', x, 0.62 * height, x, 0.78 * height));
  }
  s.push(seg('facade', cx - 0.21 * width, 0.78 * height, cx + 0.21 * width, 0.78 * height));
  s.push(seg('facade', cx - 0.24 * width, 0.81 * height, cx + 0.24 * width, 0.81 * height));

  // Dome: hemisphere + ribs + lantern + cross
  s.push(
    ...arc('dome', cx, 0.52 * height, 0.115 * width, 0.155 * height, Math.PI, 2 * Math.PI, 18),
  );
  for (const f of [-1, -0.6, -0.25, 0.25, 0.6, 1]) {
    s.push(seg('dome', cx + f * 0.115 * width, 0.52 * height, cx, 0.52 * height - 0.155 * height));
  }
  s.push(seg('dome', cx - 0.014 * width, 0.365 * height, cx - 0.014 * width, 0.315 * height));
  s.push(seg('dome', cx + 0.014 * width, 0.365 * height, cx + 0.014 * width, 0.315 * height));
  s.push(seg('dome', cx - 0.014 * width, 0.365 * height, cx + 0.014 * width, 0.365 * height));
  s.push(seg('dome', cx - 0.014 * width, 0.315 * height, cx, 0.295 * height));
  s.push(seg('dome', cx + 0.014 * width, 0.315 * height, cx, 0.295 * height));
  s.push(seg('dome', cx, 0.295 * height, cx, 0.255 * height));
  s.push(seg('dome', cx - 0.008 * width, 0.27 * height, cx + 0.008 * width, 0.27 * height));

  // Colonnade: two elliptical arms embracing the piazza
  const py = 0.9 * height;
  s.push(...arc('colonnade', cx, py, 0.4 * width, 0.14 * height, Math.PI, Math.PI * 1.46, 20));
  s.push(...arc('colonnade', cx, py, 0.4 * width, 0.14 * height, Math.PI * 1.54, 2 * Math.PI, 20));
  s.push(...arc('colonnade', cx, py, 0.36 * width, 0.115 * height, Math.PI, Math.PI * 1.46, 20));
  s.push(
    ...arc('colonnade', cx, py, 0.36 * width, 0.115 * height, Math.PI * 1.54, 2 * Math.PI, 20),
  );

  // Obelisk centred in the piazza
  s.push(seg('obelisk', cx - 0.006 * width, 0.88 * height, cx - 0.006 * width, 0.7 * height));
  s.push(seg('obelisk', cx + 0.006 * width, 0.88 * height, cx + 0.006 * width, 0.7 * height));
  s.push(seg('obelisk', cx - 0.006 * width, 0.7 * height, cx, 0.675 * height));
  s.push(seg('obelisk', cx + 0.006 * width, 0.7 * height, cx, 0.675 * height));
  s.push(seg('obelisk', cx - 0.012 * width, 0.88 * height, cx + 0.012 * width, 0.88 * height));

  return s;
}

export function visibleSegmentCount(total: number, drawProgress: number): number {
  const p = Math.min(1, Math.max(0, drawProgress));
  return Math.round(total * p);
}
