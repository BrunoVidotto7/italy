export interface DomeStage {
  readonly steps: number;
  readonly label: string;
}

export const DOME_TOTAL_STEPS = 551;

export const DOME_STAGES: readonly DomeStage[] = [
  { steps: 0, label: 'Pé da escada — respira fundo' },
  { steps: 231, label: 'Terraço: os mosaicos da cúpula bem de perto' },
  { steps: 320, label: 'Entre as duas cascas da cúpula — a parede inclina!' },
  { steps: 480, label: 'Escada em caracol, só cabe um por vez' },
  { steps: 551, label: 'Topo! Roma inteira aos seus pés' },
];

export function nextStageIndex(current: number): number {
  return Math.min(current + 1, DOME_STAGES.length - 1);
}
