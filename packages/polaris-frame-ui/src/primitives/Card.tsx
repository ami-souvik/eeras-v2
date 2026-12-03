"use client";

import React from "react";

export interface CardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  padded?: boolean;
  muted?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Card({
  title,
  subtitle,
  actions,
  padded = true,
  muted = false,
  className = "",
  children,
}: CardProps) {
  return (
    <section
      className={[
        "rounded-xl shadow-[0_9px_10px_-8px_rgba(0,0,0,0.13),0_-2px_4px_rgba(255,255,255,0.5),0_2px_1px_-1px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.07)]",
        muted ? "bg-[#f7f7f7]" : "bg-white",
        padded ? "p-4" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {title || actions || subtitle ? (
        <header className="mb-3 flex items-start justify-between gap-3">
          <div>
            {title ? (
              <h2 className="m-0 text-sm font-semibold text-[#101010]">
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className="m-0 mt-0.5 text-xs text-[#616161]">{subtitle}</p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex items-center gap-2">{actions}</div>
          ) : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function CardSection({
  title,
  className = "",
  children,
}: {
  title?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`[&+&]:mt-3.5 [&+&]:border-t [&+&]:border-black/8 [&+&]:pt-3.5 ${className}`.trim()}
    >
      {title ? (
        <h3 className="m-0 mb-2 text-[13px] font-semibold text-[#101010]">
          {title}
        </h3>
      ) : null}
      {children}
    </div>
  );
}
