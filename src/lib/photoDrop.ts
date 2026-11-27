export function dropDelays(count: number, isMobile: boolean): number[] {
  return Array.from(
    { length: count },
    (_, i) =>
      Math.round((isMobile ? Math.floor(i / 3) * 0.9 + (i % 3) * 0.3 : i * 0.3) * 100) / 100,
  );
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(max-width: 640px)').matches;
}
