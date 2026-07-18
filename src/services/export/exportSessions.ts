import type { SessionRecord } from '@/types/human';

function download(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function timestampedFilename(extension: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `moodos-sessions-${stamp}.${extension}`;
}

/** Exports the full session history as pretty-printed JSON. */
export function exportSessionsAsJSON(sessions: SessionRecord[]): void {
  download(timestampedFilename('json'), JSON.stringify(sessions, null, 2), 'application/json');
}

const CSV_COLUMNS: (keyof SessionRecord)[] = [
  'id',
  'startedAt',
  'endedAt',
  'durationMs',
  'avgFocus',
  'avgFatigue',
  'avgAttention',
  'avgBlinkRate',
  'dominantEmotion',
  'sampleCount',
];

function csvEscape(value: unknown): string {
  const str = String(value ?? '');
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

/** Exports the full session history as CSV (spreadsheet-friendly; drops the per-emotion breakdown object). */
export function exportSessionsAsCSV(sessions: SessionRecord[]): void {
  const header = CSV_COLUMNS.join(',');
  const rows = sessions.map((session) =>
    CSV_COLUMNS.map((col) => csvEscape(session[col])).join(',')
  );
  download(timestampedFilename('csv'), [header, ...rows].join('\n'), 'text/csv');
}
