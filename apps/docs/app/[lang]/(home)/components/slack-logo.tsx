import type { ComponentProps } from "react";

const COLORS = ["#36C5F0", "#2EB67D", "#ECB22E", "#E01E5A"];

interface SlackLogoProps extends ComponentProps<"svg"> {
  /** Draw the mark in `currentColor` instead of Slack’s brand colors. */
  monochrome?: boolean;
}

export const SlackLogo = ({ monochrome = false, ...props }: SlackLogoProps) => (
  <svg aria-hidden="true" viewBox="0 0 32 32" {...props}>
    {COLORS.map((fill, i) => (
      <path
        key={fill}
        fill={monochrome ? "currentColor" : fill}
        transform={`rotate(${90 * i} 16 16)`}
        d="M12 1a3.4 3.4 0 0 0 0 6.8h3.4V4.4A3.4 3.4 0 0 0 12 1ZM4.4 8.6a3.4 3.4 0 0 0 0 6.8H12a3.4 3.4 0 1 0 0-6.8Z"
      />
    ))}
  </svg>
);
