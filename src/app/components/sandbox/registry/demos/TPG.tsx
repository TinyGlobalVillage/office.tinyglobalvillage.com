"use client";

import { useState } from "react";
import TPG from "@tgv/module-component-library/components/ui/TPG";
import { TpgDemoRow, TpgDemoWrap } from "./TPG.styles";

export function TPGDemo() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const TOTAL = 27;
  // Sample slice indicator (rows omitted — we just show the start/end of the page).
  const start = (page - 1) * size + 1;
  const end = Math.min(page * size, TOTAL);
  return (
    <TpgDemoWrap>
      <TpgDemoRow>
        <span>Row {start}</span>
        <span>…showing {end - start + 1} of {TOTAL}</span>
      </TpgDemoRow>
      <TpgDemoRow>
        <span>Row {end}</span>
        <span>page {page}</span>
      </TpgDemoRow>
      <TPG
        total={TOTAL}
        page={page}
        pageSize={size}
        defaultPageSize={5}
        pageSizeOptions={[5, 10, 25, 50]}
        itemNoun="row"
        onPageChange={setPage}
        onPageSizeChange={setSize}
      />
    </TpgDemoWrap>
  );
}
