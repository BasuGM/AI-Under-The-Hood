export const CONTEXT_PRESETS = [
  { id: "4k", label: "4K", tokens: 4096 },
  { id: "32k", label: "32K", tokens: 32768 },
  { id: "128k", label: "128K", tokens: 131072 },
  { id: "1m", label: "1M", tokens: 1_048_576 },
] as const;

export type ContextPresetId = (typeof CONTEXT_PRESETS)[number]["id"];

export const RESPONSE_RESERVE = 1024;

export type ContextDocument = {
  id: string;
  title: string;
  tokens: number;
  newestRank: number;
};

export const DOCUMENTS: ContextDocument[] = [
  { id: "note", title: "Latest trip note", tokens: 2000, newestRank: 0 },
  { id: "bulletin", title: "Road bulletin", tokens: 8000, newestRank: 1 },
  { id: "handbook", title: "Route handbook", tokens: 40000, newestRank: 2 },
  { id: "archive", title: "City archive", tokens: 100000, newestRank: 3 },
];

export type PackedDocument = ContextDocument & {
  fits: boolean;
  reason: string;
};

export type PackResult = {
  preset: ContextPresetId;
  limit: number;
  reserve: number;
  budget: number;
  used: number;
  documents: PackedDocument[];
};

export function packContext(preset: ContextPresetId): PackResult {
  const selected = CONTEXT_PRESETS.find((item) => item.id === preset);
  if (!selected) {
    throw new Error(`Unknown context preset: ${preset}`);
  }

  const budget = Math.max(0, selected.tokens - RESPONSE_RESERVE);
  const ordered = DOCUMENTS.slice().sort((a, b) => a.newestRank - b.newestRank);
  let remaining = budget;
  let blocked = false;
  let used = 0;

  const documents = ordered.map((document) => {
    if (blocked) {
      return {
        ...document,
        fits: false,
        reason: "Older documents stay out of view once a newer whole document no longer fits.",
      };
    }
    if (document.tokens <= remaining) {
      remaining -= document.tokens;
      used += document.tokens;
      return {
        ...document,
        fits: true,
        reason: "Fits in the newest-first window.",
      };
    }
    blocked = true;
    return {
      ...document,
      fits: false,
      reason: "This whole document does not fit in the remaining budget.",
    };
  });

  return {
    preset,
    limit: selected.tokens,
    reserve: RESPONSE_RESERVE,
    budget,
    used,
    documents,
  };
}
