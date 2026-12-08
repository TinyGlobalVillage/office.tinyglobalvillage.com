"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { colors } from "../../theme";
import TopNav from "../../components/TopNav";
import { initialPageView, usePublishPageView } from "@/app/lib/pageView";
import { PageMain, Sidebar, SidebarTitle, DbButton, DbName, DbTableCount, DbSlug, TableButton, TableBtnName, TableBtnMeta, ContentArea, ContentHeader, ContentTitle, RowCount, Placeholder, ChipRow, ColumnChip, ChipName, ChipType, SkeletonBlock, DataTableWrap, StyledTable, TableHead, Th, Tr, Td, NullCell, SqlEditorWrap, SqlHeader, SqlLabel, SqlRunBtn, SqlShortcut, SqlTextarea, SqlError, SqlResultWrap, SqlResultFooter, SqlOk } from "./page.styles";

/* ── Types ─────────────────────────────────────────────────────── */

type DbInfo = {
  name: string;
  displayName: string;
  color: string;
  tableCount: number;
};

type TableInfo = {
  name: string;
  size: string;
  rowEstimate: number;
};

type ColumnInfo = {
  name: string;
  type: string;
  nullable: boolean;
  default: string | null;
};

type TableData = {
  columns: ColumnInfo[];
  rows: Record<string, string>[];
  totalRows: number;
  limit: number;
  offset: number;
};

const STATUS_COLOR: Record<string, string> = {
  refusionist_db: colors.pink,
  giocoelho_db: colors.cyan,
  tgv_db: colors.gold,
};

/* ── Components ────────────────────────────────────────────────── */

export default function DatabasePage() {
  const [databases, setDatabases] = useState<DbInfo[]>([]);
  const [selectedDb, setSelectedDb] = useState<string | null>(null);
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tableData, setTableData] = useState<TableData | null>(null);
  const [loadingDbs, setLoadingDbs] = useState(true);
  const [loadingTables, setLoadingTables] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [sql, setSql] = useState("");
  const [sqlResult, setSqlResult] = useState<string | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [sqlRunning, setSqlRunning] = useState(false);

  useEffect(() => {
    fetch("/api/db")
      .then((r) => r.json())
      .then(setDatabases)
      .finally(() => setLoadingDbs(false));
  }, []);

  // ?view=<db> or <db>/<table> — the open database (and table) is the shareable address.
  const publishView = usePublishPageView();
  const arrived = useRef(false);

  const selectDb = useCallback(async (dbName: string) => {
    setSelectedDb(dbName);
    setSelectedTable(null);
    setTableData(null);
    setSql("");
    setSqlResult(null);
    setSqlError(null);
    setLoadingTables(true);
    try {
      const res = await fetch(`/api/db/${dbName}/tables`);
      setTables(await res.json());
    } finally {
      setLoadingTables(false);
    }
  }, []);

  const selectTable = useCallback(async (db: string, table: string) => {
    setSelectedTable(table);
    setTableData(null);
    setLoadingData(true);
    setSql(`SELECT * FROM "${table}" LIMIT 50;`);
    setSqlResult(null);
    setSqlError(null);
    try {
      const res = await fetch(`/api/db/${db}/table/${table}?limit=50`);
      setTableData(await res.json());
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    const v = initialPageView();
    const m = v?.match(/^([A-Za-z0-9_]+)(?:\/([A-Za-z0-9_.]+))?$/);
    if (!m) return;
    void selectDb(m[1]).then(() => { if (m[2]) void selectTable(m[1], m[2]); });
  }, [selectDb, selectTable]);
  useEffect(() => {
    if (!arrived.current) return;
    publishView(selectedDb ? (selectedTable ? `${selectedDb}/${selectedTable}` : selectedDb) : null);
  }, [selectedDb, selectedTable, publishView]);

  const runSql = useCallback(async () => {
    if (!selectedDb || !sql.trim() || sqlRunning) return;
    setSqlRunning(true);
    setSqlResult(null);
    setSqlError(null);

    try {
      const res = await fetch(`/api/db/${selectedDb}/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: sql }),
      });

      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let csv = "";
      let err = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const chunks = buf.split("\n\n");
        buf = chunks.pop() ?? "";
        for (const chunk of chunks) {
          const raw = chunk.replace(/^data: /, "").trim();
          if (!raw) continue;
          try {
            const { type, data } = JSON.parse(raw);
            if (type === "csv") csv += data;
            if (type === "err") err += data + "\n";
          } catch { /* skip */ }
        }
      }

      if (err) setSqlError(err.trim());
      if (csv) setSqlResult(csv.trim());
    } catch (e) {
      setSqlError(String(e));
    } finally {
      setSqlRunning(false);
    }
  }, [selectedDb, sql, sqlRunning]);

  const color = selectedDb ? (STATUS_COLOR[selectedDb] ?? colors.cyan) : colors.cyan;

  return (
    <>
      <TopNav />
      <PageMain>
        {/* Left: DB list */}
        <Sidebar $width={224}>
          <SidebarTitle>Databases</SidebarTitle>
          {loadingDbs
            ? [0, 1, 2].map((i) => <SkeletonBlock key={i} $h={64} />)
            : databases.map((db) => (
                <DbButton
                  key={db.name}
                  $active={selectedDb === db.name}
                  $color={db.color}
                  onClick={() => selectDb(db.name)}
                >
                  <DbName $color={db.color}>{db.displayName}</DbName>
                  <DbTableCount>{db.tableCount} tables</DbTableCount>
                  <DbSlug>{db.name}</DbSlug>
                </DbButton>
              ))}
        </Sidebar>

        {/* Middle: Table list */}
        <Sidebar $width={208} $borderLeft>
          <SidebarTitle>{selectedDb ? "Tables" : "Select a DB"}</SidebarTitle>
          {loadingTables
            ? Array.from({ length: 8 }).map((_, i) => <SkeletonBlock key={i} $h={32} />)
            : tables.map((t) => (
                <TableButton
                  key={t.name}
                  $active={selectedTable === t.name}
                  $color={color}
                  onClick={() => selectedDb && selectTable(selectedDb, t.name)}
                >
                  <TableBtnName>{t.name}</TableBtnName>
                  <TableBtnMeta>
                    ~{t.rowEstimate.toLocaleString()} rows · {t.size}
                  </TableBtnMeta>
                </TableButton>
              ))}
        </Sidebar>

        {/* Right: Data + SQL */}
        <ContentArea>
          {selectedTable ? (
            <ContentHeader>
              <ContentTitle $color={color}>{selectedTable}</ContentTitle>
              {tableData && (
                <RowCount>{tableData.totalRows.toLocaleString()} total rows</RowCount>
              )}
            </ContentHeader>
          ) : (
            <Placeholder>
              {selectedDb ? "← Select a table" : "← Select a database"}
            </Placeholder>
          )}

          {tableData && (
            <ChipRow>
              {tableData.columns.map((col) => (
                <ColumnChip
                  key={col.name}
                  $color={color}
                  title={`${col.type}${col.nullable ? " | nullable" : ""}${col.default ? ` | default: ${col.default}` : ""}`}
                >
                  <ChipName $color={color}>{col.name}</ChipName>
                  <ChipType>{col.type}</ChipType>
                </ColumnChip>
              ))}
            </ChipRow>
          )}

          {loadingData ? (
            <SkeletonBlock $h={200} />
          ) : tableData?.rows.length ? (
            <DataTableComponent data={tableData} color={color} />
          ) : null}

          {selectedDb && (
            <SqlEditorComponent
              value={sql}
              onChange={setSql}
              onRun={runSql}
              running={sqlRunning}
              result={sqlResult}
              error={sqlError}
              color={color}
            />
          )}
        </ContentArea>
      </PageMain>
    </>
  );
}

function DataTableComponent({ data, color }: { data: TableData; color: string }) {
  const cols = data.columns.map((c) => c.name);

  return (
    <DataTableWrap $color={color}>
      <StyledTable>
        <TableHead $color={color}>
          <tr>
            {cols.map((c) => (
              <Th key={c} $color={color}>{c}</Th>
            ))}
          </tr>
        </TableHead>
        <tbody>
          {data.rows.map((row, i) => (
            <Tr key={i}>
              {cols.map((c) => (
                <Td key={c} title={row[c]}>
                  {row[c] === "" ? <NullCell>null</NullCell> : row[c]}
                </Td>
              ))}
            </Tr>
          ))}
        </tbody>
      </StyledTable>
    </DataTableWrap>
  );
}

function SqlEditorComponent({
  value, onChange, onRun, running, result, error, color,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
  running: boolean;
  result: string | null;
  error: string | null;
  color: string;
}) {
  const taRef = useRef<HTMLTextAreaElement>(null);

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      onRun();
    }
  };

  return (
    <SqlEditorWrap $color={color}>
      <SqlHeader>
        <SqlLabel>SQL Editor</SqlLabel>
        <SqlRunBtn $color={color} onClick={onRun} disabled={running || !value.trim()}>
          {running ? "⟳ Running…" : "▶ Run"}
          <SqlShortcut>⌘↵</SqlShortcut>
        </SqlRunBtn>
      </SqlHeader>

      <SqlTextarea
        ref={taRef}
        $color={color}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKey}
        rows={4}
        spellCheck={false}
        placeholder='SELECT * FROM users LIMIT 10;'
      />

      {result && <SqlResultTableComponent csv={result} color={color} />}
      {error && <SqlError>{error}</SqlError>}
    </SqlEditorWrap>
  );
}

function SqlResultTableComponent({ csv, color }: { csv: string; color: string }) {
  const lines = csv.split("\n").filter((l) => l.trim());
  if (!lines.length) return <SqlOk>Query OK (no rows returned)</SqlOk>;

  const headers = lines[0].split(",").map((h) => h.replace(/^"|"$/g, ""));
  const rows = lines.slice(1).map((line) => {
    const values: string[] = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') { inQ = !inQ; continue; }
      if (line[i] === "," && !inQ) { values.push(cur); cur = ""; continue; }
      cur += line[i];
    }
    values.push(cur);
    return values;
  });

  return (
    <SqlResultWrap $color={color}>
      <StyledTable>
        <TableHead $color={color}>
          <tr>
            {headers.map((h) => (
              <Th key={h} $color={color}>{h}</Th>
            ))}
          </tr>
        </TableHead>
        <tbody>
          {rows.map((row, i) => (
            <Tr key={i}>
              {row.map((cell, j) => (
                <Td key={j} title={cell}>
                  {cell || <NullCell>null</NullCell>}
                </Td>
              ))}
            </Tr>
          ))}
        </tbody>
      </StyledTable>
      <SqlResultFooter>
        {rows.length} row{rows.length !== 1 ? "s" : ""}
      </SqlResultFooter>
    </SqlResultWrap>
  );
}
