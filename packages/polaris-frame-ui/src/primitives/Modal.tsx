"use client";

import React, { useEffect } from "react";
import { Button } from "./Button";

export interface ModalProps {
  open: boolean;
  title?: React.ReactNode;
  ariaLabel?: string;
  maxWidth?: number;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Modal({
  open,
  title,
  ariaLabel,
  maxWidth = 480,
  onClose,
  footer,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? (typeof title === "string" ? title : "Dialog")}
      onClick={onClose}
    >
      <div
        className="w-full rounded-2xl bg-white p-5 shadow-[0_20px_48px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.08)]"
        style={{ maxWidth: `${maxWidth}px` }}
        onClick={(e) => e.stopPropagation()}
      >
        {title ? (
          <h2 className="m-0 mb-2 text-base font-semibold text-[#101010]">
            {title}
          </h2>
        ) : null}
        <div>{children}</div>
        {footer ? (
          <div className="mt-4 flex justify-end gap-2">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

export interface DeleteConfirmModalProps {
  open: boolean;
  itemName: string;
  title?: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  deletingLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function DeleteConfirmModal({
  open,
  itemName,
  title,
  description,
  confirmLabel = "Delete product",
  deletingLabel = "Deleting...",
  onCancel,
  onConfirm,
  isDeleting = false,
}: DeleteConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      maxWidth={420}
      ariaLabel={`Delete ${itemName}`}
      title={title ?? `Delete ${itemName}?`}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? deletingLabel : confirmLabel}
          </Button>
        </>
      }
    >
      <p className="m-0 mb-4 text-[13px] leading-[19px] text-[#616161]">
        {description ?? (
          <>
            This will permanently remove <strong>{itemName}</strong> from your
            storefront and collections. This action cannot be undone.
          </>
        )}
      </p>
    </Modal>
  );
}
