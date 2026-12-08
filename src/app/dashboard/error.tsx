"use client";

import { useEffect } from "react";
import { Overlay, Box, Icon, Heading, Message, RetryBtn } from "./error.styles";

/* ── Component ─────────────────────────────────────────────── */

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Dashboard] caught error:", error);
  }, [error]);

  return (
    <Overlay>
      <Box>
        <Icon>&#x26a0;</Icon>
        <Heading>Something went wrong</Heading>
        <Message>{error.message || "An unexpected error occurred."}</Message>
        <RetryBtn onClick={reset}>&#x21ba; Try again</RetryBtn>
      </Box>
    </Overlay>
  );
}
