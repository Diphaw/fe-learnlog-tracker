"use client";

import { useEffect } from "react";

interface ShortcutOptions {
  key: string;
  metaOrCtrl?: boolean;
  ignoreInputs?: boolean;
  enabled?: boolean;
  onTrigger: (event: KeyboardEvent) => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  if (tagName === "input" || tagName === "textarea" || tagName === "select") {
    return true;
  }
  return target.isContentEditable;
}

export function useKeyboardShortcut({
  key,
  metaOrCtrl = false,
  ignoreInputs = true,
  enabled = true,
  onTrigger,
}: ShortcutOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (metaOrCtrl) {
        if (!(event.metaKey || event.ctrlKey)) return;
      } else {
        if (event.metaKey || event.ctrlKey || event.altKey) return;
      }

      if (ignoreInputs && isEditableElement(event.target)) {
        return;
      }

      if (event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        onTrigger(event);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, ignoreInputs, key, metaOrCtrl, onTrigger]);
}
