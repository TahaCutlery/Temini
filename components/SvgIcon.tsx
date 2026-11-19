"use client";

import React from "react";

export interface SvgIconProps {
  src: string;
  className?: string;
  color?: string;
  ariaLabel?: string;
}

export default function SvgIcon({
  src,
  className = "w-5 h-5",
  color = "bg-neutral-600 dark:bg-neutral-300",
  ariaLabel,
}: SvgIconProps) {
  return (
    <span
      className={`inline-block shrink-0 ${className} ${color}`}
      style={{
        maskImage: `url("${src}")`,
        WebkitMaskImage: `url("${src}")`,
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      }}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
    />
  );
}
