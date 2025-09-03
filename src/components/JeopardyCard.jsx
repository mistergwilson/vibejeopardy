import React, { useState } from "react";

/**
 * Props:
 *  value: number (e.g., 100, 200...)
 *  answer: string
 *  used: boolean
 *  onUse: () => void
 */
export default function JeopardyCard({ value, answer, used, onUse }) {
  const [flipped, setFlipped] = useState(false);

  const handleClick = () => {
    if (used) return;
    setFlipped((f) => !f);
    // mark as used only when first reveal
    if (!flipped) onUse?.();
  };

  return (
    <button
      className={`card ${flipped ? "is-flipped" : ""} ${used ? "is-used" : ""}`}
      onClick={handleClick}
      disabled={used}
      aria-label={used ? `Used ${value}` : `Reveal ${value}`}
    >
      <div className="card-inner">
        <div className="card-face card-front">
          <span className="money">${value}</span>
        </div>
        <div className="card-face card-back">
          <span className="answer">{answer || "—"}</span>
        </div>
      </div>
    </button>
  );
}