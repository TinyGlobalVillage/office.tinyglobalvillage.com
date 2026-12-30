import { SVGProps } from "react";

export default function FaxIcon({ size = 16, ...rest }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg" {...rest}>
      <path d="M7 9V3h10v6" />
      <rect x="3" y="9" width="18" height="9" rx="2" />
      <path d="M7 15h10v6H7z" />
      <path d="M17.5 12.5h.01" />
    </svg>
  );
}
