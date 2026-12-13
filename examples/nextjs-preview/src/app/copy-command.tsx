"use client";

import { useEffect, useState } from "react";

export function CopyCommand({ command }: { command: string }) {
  const [feedback, setFeedback] = useState<string>();

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(undefined), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setFeedback("Copied");
    } catch {
      setFeedback(`Select ${command}`);
    }
  }

  return (
    <button type="button" className="primary" onClick={copy} aria-live="polite">
      {feedback ?? "Copy command"}
    </button>
  );
}
