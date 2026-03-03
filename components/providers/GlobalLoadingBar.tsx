"use client";

import * as React from "react";
import { useIsFetching } from "@tanstack/react-query";

export const GlobalLoadingBar: React.FC = () => {
  const isFetching = useIsFetching();
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (isFetching > 0) {
      setVisible(true);
    } else {
      const timeout = setTimeout(() => setVisible(false), 250);
      return () => clearTimeout(timeout);
    }
  }, [isFetching]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[9999]">
      <div className="mx-auto h-0.5 w-full max-w-6xl overflow-hidden rounded-b-full bg-transparent">
        <div className="loading-bar h-full w-full bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400" />
      </div>
    </div>
  );
};

