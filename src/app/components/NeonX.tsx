"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { type GlowColor } from "../theme";
import Tooltip from "./ui/Tooltip";
import { Btn } from "./NeonX.styles";

type Size = "sm" | "md" | "lg";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  accent?: GlowColor;
  color?: string;
  size?: Size | "row";
  children?: ReactNode;
};

export default function NeonX({
  accent = "pink",
  color,
  size = "md",
  title = "Close",
  "aria-label": ariaLabel,
  children,
  ...rest
}: Props) {
  // The shared tooltip, never a native title (t470).
  return (
    <Tooltip label={title}>
      <Btn
        type="button"
        $accent={accent}
        $color={color}
        $size={size}
        aria-label={ariaLabel ?? title}
        {...rest}
      >
        {children ?? "\u2715"}
      </Btn>
    </Tooltip>
  );
}
