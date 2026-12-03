import { SVGProps } from "react";

/** A prism splitting one ray into three — the Experience Lab (one brief, many design decisions). */
export default function ExperienceLabIcon({ size = 16, ...rest }: { size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...rest}>
      <path d="M10 4.5L17 19H3L10 4.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M1.5 12.5h5.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M13.6 11l8-2.5M14.6 13.2l7.4.3M15.6 15.4l6 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
