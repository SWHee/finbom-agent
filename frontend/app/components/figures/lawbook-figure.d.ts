export type LawbookFigure = {
  play(on: boolean): void;
  open(tab: number | null): void;
  destroy(): void;
};

export function lawbook(
  el: HTMLElement,
  options?: { intensity?: number; onRead?: (text: string) => void },
): LawbookFigure;
