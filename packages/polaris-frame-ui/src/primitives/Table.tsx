"use client";

import React from "react";

export type TableAlign = "left" | "center" | "right";

const ALIGN_CLASSES: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export interface TableCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function TableCard({
  className = "",
  children,
  ...rest
}: TableCardProps) {
  return (
    <div
      className={`overflow-hidden rounded-2xl bg-white shadow-[0_9px_10px_-8px_rgba(0,0,0,0.13),0_-2px_4px_rgba(255,255,255,0.5),0_2px_1px_-1px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.07)] ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface TableToolbarProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function TableToolbar({
  className = "",
  children,
  ...rest
}: TableToolbarProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 border-b border-black/8 px-3.5 py-2.5 ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface TableTabProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export function TableTab({
  active = false,
  className = "",
  type = "button",
  children,
  ...rest
}: TableTabProps) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-lg border-0 px-2.5 py-[5px] text-[12.5px] font-medium transition-colors ${
        active
          ? "bg-[#efefef] text-[#101010]"
          : "bg-transparent text-[#616161] hover:bg-[#f4f4f4] hover:text-[#101010]"
      } ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface TableProps
  extends React.TableHTMLAttributes<HTMLTableElement> {
  wrapperClassName?: string;
  bordered?: boolean;
}

export function Table({
  className = "",
  wrapperClassName = "",
  bordered = false,
  children,
  ...rest
}: TableProps) {
  return (
    <div
      className={`w-full overflow-x-auto ${
        bordered ? "rounded-xl border border-black/10" : ""
      } ${wrapperClassName}`.trim()}
    >
      <table
        className={`w-full border-collapse text-left ${className}`.trim()}
        {...rest}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead className={`bg-[#fafafa] ${className}`.trim()} {...rest}>
      {children}
    </thead>
  );
}

export function TableBody({
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={`[&>tr:last-child>td]:border-b-0 ${className}`.trim()}
      {...rest}
    >
      {children}
    </tbody>
  );
}

export function TableFooter({
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tfoot
      className={`border-t border-black/8 bg-[#fafafa] text-[12.5px] text-[#303030] ${className}`.trim()}
      {...rest}
    >
      {children}
    </tfoot>
  );
}

export interface TableRowProps
  extends React.HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
  clickable?: boolean;
}

export function TableRow({
  selected = false,
  clickable = false,
  className = "",
  children,
  ...rest
}: TableRowProps) {
  return (
    <tr
      className={`transition-colors hover:bg-[#fafafa] ${
        selected ? "bg-[#f5f8ff]" : ""
      } ${clickable ? "cursor-pointer" : ""} ${className}`.trim()}
      {...rest}
    >
      {children}
    </tr>
  );
}

export interface TableHeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: TableAlign;
}

export function TableHead({
  align = "left",
  className = "",
  children,
  ...rest
}: TableHeadProps) {
  return (
    <th
      className={`whitespace-nowrap border-b border-black/8 bg-[#fafafa] px-3.5 py-2.5 text-xs font-medium text-[#616161] ${ALIGN_CLASSES[align]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </th>
  );
}

export interface TableCellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: TableAlign;
  numeric?: boolean;
  muted?: boolean;
}

export function TableCell({
  align = "left",
  numeric = false,
  muted = false,
  className = "",
  children,
  ...rest
}: TableCellProps) {
  return (
    <td
      className={`border-b border-black/8 px-3.5 py-[11px] align-middle text-[13px] ${
        muted ? "text-[#616161]" : "text-[#101010]"
      } ${numeric ? "tabular-nums" : ""} ${ALIGN_CLASSES[align]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </td>
  );
}

export interface TableEmptyProps {
  colSpan: number;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

export function TableEmpty({
  colSpan,
  title = "No items found",
  description,
  action,
}: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-1.5">
          <div className="text-[13px] font-medium text-[#101010]">{title}</div>
          {description ? (
            <p className="m-0 text-xs text-[#616161]">{description}</p>
          ) : null}
          {action ? <div className="mt-2">{action}</div> : null}
        </div>
      </td>
    </tr>
  );
}
