export type Halt = { slug?: string; face?: string; y0?: number; y1?: number; reason?: string };
export type PageRef = string | { slug?: string; pass?: boolean; faces?: { desktop?: number; tablet?: number; mobile?: number } };
export type Item = {
  kind: "quote" | "job";
  id: string;
  status?: string;
  sourceUrl?: string;
  stagingSite?: string | null;
  targetSite?: string | null;
  fidelity?: number | null;
  halts?: Halt[];
  pages?: PageRef[] | number;
  costUsd?: number | null;
  clientName?: string;
  createdAt?: string;
};
