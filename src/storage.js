const KEY = "jeopardyBoards_v1";

export function loadBoards() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveBoards(boards) {
  localStorage.setItem(KEY, JSON.stringify(boards));
}

export function upsertBoard(board) {
  const boards = loadBoards();
  const idx = boards.findIndex((b) => b.id === board.id);
  if (idx >= 0) boards[idx] = board;
  else boards.push(board);
  saveBoards(boards);
  return boards;
}

export function deleteBoard(id) {
  const boards = loadBoards().filter((b) => b.id !== id);
  saveBoards(boards);
  return boards;
}