import React, { useMemo, useState } from "react";
import Board from "./components/Board.jsx";
import BoardBuilder from "./components/BoardBuilder.jsx";
import { loadBoards } from "./storage.js";

export default function App() {
  const [mode, setMode] = useState("builder"); // 'builder' | 'play'
  const [activeBoard, setActiveBoard] = useState(() => {
    const saved = loadBoards()[0];
    return (
      saved || {
        id: "demo",
        name: "Demo Board",
        categories: [
          { title: "Sample 1", rows: [{ value: 100, answer: "Example answer A" }, { value: 200, answer: "Example answer B" }] },
          { title: "Sample 2", rows: [{ value: 100, answer: "Example answer C" }] }
        ]
      }
    );
  });

  const hasCategories = useMemo(() => activeBoard?.categories?.length > 0, [activeBoard]);

  return (
    <div className="app">
      <nav className="topbar">
        <div className="brand"><header className="site-header"><h1 className="site-title">Jeopardy Board Builder</h1>
        <p className="site-subtitle">Create and play custom Jeopardy games</p></header>
</div>
        <div className="spacer"></div>
        <button className={`tab ${mode === "builder" ? "active" : ""}`} onClick={() => setMode("builder")}>
          Build
        </button>
        <button className={`tab ${mode === "play" ? "active" : ""}`} onClick={() => setMode("play")} disabled={!hasCategories}>
          Play
        </button>
      </nav>

      {mode === "builder" ? (
        <BoardBuilder
          onPreview={(draft) =>
            setActiveBoard({
              id: draft.id || "preview",
              name: draft.name || "Preview",
              categories: draft.categories
            })
          }
        />
      ) : (
        <Board board={activeBoard} />
      )}
    </div>
  );
}
