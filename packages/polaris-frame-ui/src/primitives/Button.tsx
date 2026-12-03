"use client";

import React from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-soft";

export type ButtonSize = "sm" | "md";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#1a1a1a] text-white border-transparent hover:bg-[#303030]",
  secondary:
    "bg-white text-[#101010] border-black/15 shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-[#f7f7f7]",
  ghost:
    "bg-transparent text-[#616161] border-transparent hover:bg-[#f2f2f2] hover:text-[#101010]",
  danger:
    "bg-[#b91c1c] text-white border-transparent hover:bg-[#991b1b]",
  "danger-soft":
    "bg-[#fee2e2] text-[#b91c1c] border-transparent hover:bg-[#fecaca]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-7 px-2.5 text-xs",
  md: "h-8 px-3.5 text-[13px]",
};

export function Button({
  variant = "secondary",
  size = "md",
  pill = false,
  loading = false,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center gap-1.5 font-medium border cursor-pointer transition-colors duration-150 disabled:opacity-55 disabled:cursor-not-allowed",
    pill ? "rounded-full" : "rounded-lg",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      {...rest}
    >
      {children}
    </button>
  );
}
