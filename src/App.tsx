import { useState, useCallback } from "react";
import "./App.css";

// ─── Note data ────────────────────────────────────────────────────────────────
// Staff lines (treble clef) sit at y = 60, 80, 100, 120, 140
// Each diatonic step = 10px upward (decreasing y)

interface NoteInfo {
  id: string;
  letter: string; // A–G
  y: number;      // SVG y of notehead centre
  ledgerLines: number[]; // y-coords of ledger lines to draw
}

const STAFF_LINES = [60, 80, 100, 120, 140];

// Treble clef note positions (C4 = middle C, one ledger line below staff)
const ALL_NOTES: NoteInfo[] = [
  { id: "C4", letter: "C", y: 160, ledgerLines: [160] },
  { id: "D4", letter: "D", y: 150, ledgerLines: [] },
  { id: "E4", letter: "E", y: 140, ledgerLines: [] },
  { id: "F4", letter: "F", y: 130, ledgerLines: [] },
  { id: "G4", letter: "G", y: 120, ledgerLines: [] },
  { id: "A4", letter: "A", y: 110, ledgerLines: [] },
  { id: "B4", letter: "B", y: 100, ledgerLines: [] },
  { id: "C5", letter: "C", y:  90, ledgerLines: [] },
  { id: "D5", letter: "D", y:  80, ledgerLines: [] },
  { id: "E5", letter: "E", y:  70, ledgerLines: [] },
  { id: "F5", letter: "F", y:  60, ledgerLines: [] },
  { id: "G5", letter: "G", y:  50, ledgerLines: [] },
  { id: "A5", letter: "A", y:  40, ledgerLines: [40] },
];

const NOTE_LETTERS = ["C", "D", "E", "F", "G", "A", "B"];

function shuffled<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── Staff SVG ────────────────────────────────────────────────────────────────

const STAFF_LEFT  = 80;
const STAFF_RIGHT = 340;
const NOTE_X      = 220;

function Staff({ note, state }: {
  note: NoteInfo;
  state: "idle" | "correct" | "wrong";
}) {
  const stemUp = note.y >= 100;
  const noteColor =
    state === "correct" ? "#22c55e" :
    state === "wrong"   ? "#ef4444" :
    "#f1f5f9";

  const stemX     = stemUp ? NOTE_X + 6 : NOTE_X - 6;
  const stemStart = note.y + (stemUp ? -4 : 4);
  const stemEnd   = note.y + (stemUp ? -38 : 38);

  return (
    <svg viewBox="0 0 400 210" className="staff-svg" aria-label="music staff">
      {/* Staff lines */}
      {STAFF_LINES.map((y) => (
        <line key={y} x1={STAFF_LEFT} y1={y} x2={STAFF_RIGHT} y2={y}
          stroke="#94a3b8" strokeWidth={1.5} />
      ))}

      {/* Treble clef */}
      <text x={STAFF_LEFT - 8} y={136}
        fontSize={92} fill="#94a3b8"
        fontFamily="serif" dominantBaseline="auto"
        style={{ userSelect: "none" }}>𝄞</text>

      {/* Ledger lines */}
      {note.ledgerLines.map((ly) => (
        <line key={ly}
          x1={NOTE_X - 16} y1={ly} x2={NOTE_X + 16} y2={ly}
          stroke="#94a3b8" strokeWidth={1.5} />
      ))}

      {/* Stem */}
      <line x1={stemX} y1={stemStart} x2={stemX} y2={stemEnd}
        stroke={noteColor} strokeWidth={2} />

      {/* Notehead */}
      <ellipse cx={NOTE_X} cy={note.y} rx={9} ry={6.5}
        fill={noteColor}
        transform={`rotate(-15, ${NOTE_X}, ${note.y})`} />
    </svg>
  );
}

// ─── Main app ─────────────────────────────────────────────────────────────────

type GameState = "playing" | "correct" | "wrong";

export default function App() {
  const [queue]    = useState<NoteInfo[]>(() => shuffled(ALL_NOTES));
  const [current,  setCurrent]  = useState(0);
  const [score,    setScore]    = useState(0);
  const [gameState, setGameState] = useState<GameState>("playing");
  const [chosen,   setChosen]   = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const note = queue[current];

  const handleAnswer = useCallback((letter: string) => {
    if (gameState !== "playing") return;
    setChosen(letter);
    if (letter === note.letter) {
      setGameState("correct");
      setScore((s) => s + 1);
    } else {
      setGameState("wrong");
    }
  }, [gameState, note]);

  const next = () => {
    const nextIdx = current + 1;
    if (nextIdx >= queue.length) {
      setFinished(true);
    } else {
      setCurrent(nextIdx);
      setGameState("playing");
      setChosen(null);
    }
  };

  if (finished) {
    const pct = Math.round((score / queue.length) * 100);
    return (
      <div className="app">
        <div className="finish-card">
          <h1>Done!</h1>
          <p className="final-score">{score} / {queue.length}</p>
          <p className="final-pct">{pct}%</p>
          <p className="final-msg">
            {pct >= 80 ? "Excellent — you're reading music!" :
             pct >= 50 ? "Good progress, keep practicing!" :
             "Keep going — it takes time!"}
          </p>
          <button onClick={() => window.location.reload()}>Play Again</button>
        </div>
      </div>
    );
  }

  const staffState =
    gameState === "correct" ? "correct" :
    gameState === "wrong"   ? "wrong"   : "idle";

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">🎵 Music Reader</h1>
        <div className="stats">
          <span>{current + 1} / {queue.length}</span>
          <span className="score-badge">Score: {score}</span>
        </div>
      </header>

      <div className={`prompt prompt--${gameState}`}>
        {gameState === "playing" && (
          <span>What note is this?</span>
        )}
        {gameState === "correct" && (
          <>
            <span className="icon-correct">✓</span>
            <span>Correct! That's <strong>{note.id}</strong></span>
            <button className="btn-next" onClick={next}>Next →</button>
          </>
        )}
        {gameState === "wrong" && (
          <>
            <span className="icon-wrong">✗</span>
            <span>
              That's <strong>{chosen}</strong> — the note is{" "}
              <strong>{note.id}</strong>
            </span>
            <button className="btn-next" onClick={next}>Next →</button>
          </>
        )}
      </div>

      <div className="staff-card">
        <Staff note={note} state={staffState} />
      </div>

      <div className="note-buttons">
        {NOTE_LETTERS.map((letter) => {
          let cls = "note-btn";
          if (gameState !== "playing") {
            if (letter === note.letter) cls += " note-btn--correct";
            else if (letter === chosen)  cls += " note-btn--wrong";
          }
          return (
            <button key={letter} className={cls}
              onClick={() => handleAnswer(letter)}
              disabled={gameState !== "playing"}>
              {letter}
            </button>
          );
        })}
      </div>

      <footer className="footer">
        <button className="btn-skip" onClick={next}>Skip</button>
      </footer>
    </div>
  );
}
