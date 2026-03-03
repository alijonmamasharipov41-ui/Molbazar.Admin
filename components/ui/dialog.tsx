"use client";

import * as React from "react";
import { createPortal } from "react-dom";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  children,
}) => {
  React.useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <>
      {typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
              aria-hidden
              onClick={() => onOpenChange(false)}
            />
            <div
              className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-1 flex-col overflow-hidden p-6">
                {children}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export const DialogHeader: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className="mb-4 flex-shrink-0 space-y-1.5">{children}</div>;

export const DialogTitle: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <h2 className="text-base font-semibold leading-tight text-zinc-50">
    {children}
  </h2>
);

export const DialogDescription: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <p className="text-[13px] text-zinc-400">{children}</p>;

export const DialogBody: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className="py-2">{children}</div>;

export const DialogFooter: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => (
  <div
    className={`mt-6 flex flex-shrink-0 flex-wrap items-center justify-end gap-2 ${className}`.trim()}
  >
    {children}
  </div>
);
