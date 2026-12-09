import type { ReactNode } from "react";
import { type GlowColor } from "@/app/theme";
import { Card, Title, Subtitle } from "./DashCard.styles";

interface DashCardProps {
  title: string;
  subtitle?: string;
  glow?: GlowColor;
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function DashCard({
  title,
  subtitle,
  glow = "cyan",
  children,
  className = "",
  onClick,
  style,
}: DashCardProps) {
  return (
    <Card $glow={glow} className={className} onClick={onClick} style={style}>
      <Title $glow={glow}>{title}</Title>
      {subtitle && <Subtitle>{subtitle}</Subtitle>}
      {children}
    </Card>
  );
}
