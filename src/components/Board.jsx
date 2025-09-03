import React, { useMemo, useState } from "react";
import JeopardyCard from "./JeopardyCard.jsx";

/**
 * board schema:
 * {
 *   id: string,
 *   name: string,
 *   categories: [
 *     {
 *       title: string,
 *       rows: [ { value: number, answer: string } ... up to 5 ]
 *     } ... up to 5 categories
 *   ]
 * }
 */

export default function Board({ board }) {
  const [usedMap, setUsedMap] = useState({}); // key: `${cIdx}-${rIdx}`

  const maxRows = useMemo(() => {
    return Math.max(...board.categories.map((c) => c.rows.length), 0);
  }, [board]);

  const markUsed = (cIdx, rIdx) => {
    const key = `${cIdx}-${rIdx}`;
    setUsedMap((m) => ({ ...m, [key]: true }));
  };

  return (
    <div className="board-wrap">
      <header className="board-header">
        <h1 className="app-title">Jeopardy Board</h1>
        <p className="subtitle">Click a dollar amount to flip and reveal the answer.</p>
      </header>

      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${board.categories.length}, 1fr)`,
          gridAutoRows: "minmax(80px, auto)"
        }}
      >
        {board.categories.map((cat, cIdx) => (
          <div className="col" key={cIdx}>
            <div className="category-title" title={cat.title}>
              {cat.title || `Category ${cIdx + 1}`}
            </div>

            {Array.from({ length: maxRows }).map((_, rIdx) => {
              const cell = cat.rows[rIdx];
              const key = `${cIdx}-${rIdx}`;
              if (!cell) {
                return (
                  <div className="empty-cell" key={key} aria-hidden="true"></div>
                );
              }
              return (
                <JeopardyCard
                  key={key}
                  value={cell.value}
                  answer={cell.answer}
                  used={!!usedMap[key]}
                  onUse={() => markUsed(cIdx, rIdx)}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}