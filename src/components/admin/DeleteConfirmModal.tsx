"use client";

interface DeleteConfirmModalProps {
  open: boolean;
  itemName: string;
  onCancel: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function DeleteConfirmModal({
  open,
  itemName,
  onCancel,
  onConfirm,
  isDeleting = false,
}: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="zg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Delete ${itemName}`}
      onClick={onCancel}
    >
      <div
        className="zg-modal-panel"
        style={{ maxWidth: "420px", padding: "20px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ margin: "0 0 8px", fontSize: "16px", fontWeight: 600, color: "#101010" }}>
          Delete {itemName}?
        </h2>
        <p style={{ margin: "0 0 18px", fontSize: "13px", lineHeight: "19px", color: "#616161" }}>
          This will permanently remove <strong>{itemName}</strong> from your
          storefront and collections. This action cannot be undone.
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <button
            type="button"
            className="zg-btn zg-btn--secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="zg-btn"
            style={{
              background: "#b91c1c",
              color: "#ffffff",
            }}
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete product"}
          </button>
        </div>
      </div>
    </div>
  );
}
