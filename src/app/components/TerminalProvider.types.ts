export type TerminalLine = {
  type: "out" | "err" | "info" | "exit" | "log";
  text: string;
  ts: number;
};

export type ShellTab = {
  id: string;
  label: string;
  lines: TerminalLine[];
  history: string[];
};
