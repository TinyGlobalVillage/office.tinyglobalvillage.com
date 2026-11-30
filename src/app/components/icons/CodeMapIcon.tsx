import { SVGProps } from "react";

/** A folded map with a pin — the Code Map (where every piece of code lives). */
export default function CodeMapIcon({ size = 16, ...rest }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...rest}>
      <path d="M3 6.5l5.5-2 7 2.5 5.5-2v13l-5.5 2-7-2.5-5.5 2v-13z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M8.5 4.5v13M15.5 7v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="15.5" cy="15" r="2" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
