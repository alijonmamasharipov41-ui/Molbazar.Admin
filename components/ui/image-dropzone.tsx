"use client";

import * as React from "react";
import { Upload } from "lucide-react";

export interface ImageDropzoneProps {
  value?: string;
  onChange: (urlOrDataUrl: string) => void;
  onClear?: () => void;
  className?: string;
  accept?: string;
}

export const ImageDropzone: React.FC<ImageDropzoneProps> = ({
  value,
  onChange,
  onClear,
  className = "",
  accept = "image/*",
}) => {
  const [dragOver, setDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const readFile = React.useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (result) onChange(result);
    };
    reader.readAsDataURL(file);
  }, [onChange]);

  const handleDrop = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) readFile(file);
    },
    [readFile]
  );

  const handleDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleFileInput = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) readFile(file);
      e.target.value = "";
    },
    [readFile]
  );

  return (
    <div className={className}>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
          dragOver
            ? "border-sky-500 bg-sky-50/50"
            : "border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileInput}
          className="hidden"
        />
        {value ? (
          <div className="relative flex w-full flex-col items-center justify-center p-2">
            <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
              <img
                src={value}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-1 text-[10px] text-zinc-500">Rasm yuklandi</p>
            {onClear && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClear();
                }}
                className="mt-1 text-[10px] text-sky-600 hover:underline"
              >
                O‘chirish
              </button>
            )}
          </div>
        ) : (
          <>
            <Upload className="h-8 w-8 text-zinc-400" />
            <p className="mt-2 text-xs text-zinc-600">
              Rasmni shu yerga tashlang yoki bosing
            </p>
          </>
        )}
      </div>
    </div>
  );
}
