export type MigrationJob = {
  id: string;
  clientName: string;
  sourceDomain: string;
  status: string;
  fidelityScore: number | null;
  createdAt: string;
};

type Surface = { id: string; slug: string; codeMode: string; dataMode: string; status: string; chosenCatalogEntryId: string | null; site: string | null; notes: string | null };
export type JobDetail = {
  job: MigrationJob & { deployLog: string | null; error: string | null };
  surfaces: Surface[];
  reviews: { id: string; reason: string; topScore: number | null }[];
  progress: { total: number; ported: number; halted: number; failed: number };
  site: string | null;
  hasRecording: boolean;
};
