"use client";

import * as React from "react";
import { Toaster } from "sonner";

export const ToastProvider: React.FC = () => {
  return (
    <Toaster
      position="top-right"
      theme="dark"
      richColors
      toastOptions={{
        style: {
          fontSize: "12px",
        },
      }}
    />
  );
};

