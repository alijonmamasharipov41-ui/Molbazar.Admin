"use client";

import * as React from "react";

export interface ToastState {
  open: boolean;
  variant?: "success" | "error" | "default";
  title?: string;
  description?: string;
}

interface ToastProps {
  state: ToastState;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ state, onClose }) => {
  if (!state.open) return null;
  const isError = state.variant === "error";
  return (
    <div
      role="alert"
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border border-zinc-200 bg-white px-4 py-3 shadow-lg"
    >
      {state.title && (
        <p className={`font-medium ${isError ? "text-red-700" : "text-zinc-900"}`}>
          {state.title}
        </p>
      )}
      {state.description && (
        <p className="mt-1 text-sm text-zinc-600">{state.description}</p>
      )}
      <button
        type="button"
        onClick={onClose}
        className="mt-2 text-xs text-zinc-500 underline hover:text-zinc-700"
      >
        Yopish
      </button>
    </div>
  );
};
