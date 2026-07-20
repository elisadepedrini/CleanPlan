"use client";

import type { MouseEvent, ReactNode } from "react";

export default function Modal({
  onOverlayClick,
  children,
}: {
  onOverlayClick: () => void;
  children: ReactNode;
}) {
  function handleOverlayClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onOverlayClick();
  }

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
