import React, { useEffect, useMemo, useState } from "react";
import { loadBoards, upsertBoard, deleteBoard } from "../storage.js";

const emptyCategory = () => ({ title: "", rows: [] });
const emptyRow = () => ({ value: 100, answer: "" });

export default function BoardBuilder({ onPreview }) {
  const [boards, setBoards] = useState(loadBoards());
  const [selectedId, setSelectedId] = useState(boards[0]?.id || "");
  const [name, setName] = useState("");
  const [categories, setCategories] = useState([emptyCategory()]);
  const canAddCategory = categories.length < 5;

  useEffect(() => {
    if (!selectedId) return;
    const b = boards.find((x) => x.id === selectedId);
    if (b) {
      setName(b.name);
      setCategories(b.categories.length ? b.categories : [emptyCategory()]);
    }
  }, [selectedId]);

  const maxRows = useMemo(
    () => Math.max(...categories.map((c) => c.rows.length), 0),
    [categories]
  );

  const addCategory = () => {
    if (!canAddCategory) return;
    setCategories((cs) => [...cs, emptyCategory()]);
  };

  const removeCategory = (idx) => {
    setCategories((cs) => cs.filter((_, i) => i !== idx));
  };

  const setCategoryTitle = (idx, title) => {
    setCategories((cs) => cs.map((c, i) => (i === idx ? { ...c, title } : c)));
  };

  const addRow = (cIdx) => {
    setCategories((cs) =>
      cs.map((c, i) =>
        i === cIdx
          ? { ...c, rows: c.rows.length < 5 ? [...c.rows, emptyRow()] : c.rows }
          : c
      )
    );
  };

  const removeRow = (cIdx, rIdx) => {
    setCategories((cs) =>
      cs.map((c, i) =>
        i === cIdx ? { ...c, rows: c.rows.filter((_, j) => j !== rIdx) } : c
      )
    );
  };

  const setRowValue = (cIdx, rIdx, value) => {
    setCategories((cs) =>
      cs.map((c, i) =>
        i === cIdx
          ? {
              ...c,
              rows: c.rows.map((r, j) => (j === rIdx ? { ...r, value: Number(value) || 0 } : r)),
            }
          : c
      )
    );
  };

  const setRowAnswer = (cIdx, rIdx, answer) => {
    setCategories((cs) =>
      cs.map((c, i) =>
        i === cIdx
          ? {
              ...c,
              rows: c.rows.map((r, j) => (j === rIdx ? { ...r, answer } : r)),
            }
          : c
      )
    );
  };

  const newBoard = () => {
    const id = crypto.randomUUID();
    const b = { id, name: "Untitled Board", categories: [emptyCategory()] };
    const list = upsertBoard(b);
    setBoards(list);
    setSelectedId(id);
  };

  const saveBoard = () => {
    if (!selectedId) return;
    const b = {
      id: selectedId,
      name: name || "Untitled Board",
      categories: categories
        .map((c) => ({
          title: c.title.trim(),
          rows: c.rows
            .filter((r) => r.value && r.answer.trim())
            .map((r) => ({ value: Number(r.value), answer: r.answer.trim() })),
        }))
        .filter((c) => c.title || c.rows.length > 0)
        .slice(0, 5),
    };
    const list = upsertBoard(b);
    setBoards(list);
    alert("Board saved!");
  };

  const removeBoard = () => {
    if (!selectedId) return;
    const ok = confirm("Delete this board?");
    if (!ok) return;
    const list = deleteBoard(selectedId);
    setBoards(list);
    const next = list[0]?.id || "";
    setSelectedId(next);
  };

  const selectedName = boards.find((b) => b.id === selectedId)?.name || "";

  return (
    <div className="builder">
      <div className="toolbar">
        <div className="row">
          <label className="label">Boards:</label>
          <select
            className="select"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {boards.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <button className="btn" onClick={newBoard}>+ New</button>
          <button className="btn danger" onClick={removeBoard} disabled={!selectedId}>Delete</button>
        </div>

        <div className="row">
          <label className="label">Board name:</label>
          <input
            className="input"
            value={name}
            placeholder={selectedName || "Untitled Board"}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="btn primary" onClick={saveBoard}>Save</button>
          <button className="btn ghost" onClick={() => onPreview({
            id: selectedId || crypto.randomUUID(),
            name: name || selectedName || "Untitled Board",
            categories
          })}>Preview</button>
        </div>
      </div>

      <div className="categories-editor">
        {categories.map((c, cIdx) => (
          <div className="category-editor" key={cIdx}>
            <div className="category-header">
              <input
                className="input category-title-input"
                placeholder={`Category ${cIdx + 1} title`}
                value={c.title}
                onChange={(e) => setCategoryTitle(cIdx, e.target.value)}
              />
              <div className="category-actions">
                <button className="btn" onClick={() => addRow(cIdx)} disabled={c.rows.length >= 5}>+ Row</button>
                <button className="btn" onClick={() => removeCategory(cIdx)} disabled={categories.length <= 1}>Remove</button>
              </div>
            </div>

            <div className="rows">
              {c.rows.map((r, rIdx) => (
                <div className="row-editor" key={rIdx}>
                  <input
                    type="number"
                    className="input value"
                    min="0"
                    step="100"
                    placeholder="Dollar"
                    value={r.value}
                    onChange={(e) => setRowValue(cIdx, rIdx, e.target.value)}
                  />
                  <textarea
                    className="input answer"
                    placeholder="Answer for this dollar amount"
                    value={r.answer}
                    onChange={(e) => setRowAnswer(cIdx, rIdx, e.target.value)}
                  />
                  <button className="btn tiny danger" onClick={() => removeRow(cIdx, rIdx)}>×</button>
                </div>
              ))}
              {c.rows.length === 0 && <p className="muted">No rows yet — add one.</p>}
            </div>
          </div>
        ))}

        <div className="add-category">
          <button className="btn" disabled={!canAddCategory} onClick={addCategory}>
            + Add Category (max 5)
          </button>
        </div>
      </div>
    </div>
  );
}