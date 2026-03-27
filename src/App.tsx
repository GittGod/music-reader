import { useState, useCallback } from "react";
import "./App.css";

// ─── Note data ────────────────────────────────────────────────────────────────
// Staff lines sit at y = 60, 80, 100, 120, 140
// Each diatonic step = 10px upward (decreasing y)

interface NoteInfo {
  id: string;
  letter: string;
  y: number;
  ledgerLines: number[];
}

const STAFF_LINES = [60, 80, 100, 120, 140];

// Treble clef: E4 (bottom line) → A5 (one ledger above), plus C4 (middle C, ledger below)
const TREBLE_NOTES: NoteInfo[] = [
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

// Bass clef: G2 (bottom line) → C4 (middle C, one ledger above), plus E2 (ledger below)
const BASS_NOTES: NoteInfo[] = [
  { id: "E2", letter: "E", y: 160, ledgerLines: [160] },
  { id: "F2", letter: "F", y: 150, ledgerLines: [] },
  { id: "G2", letter: "G", y: 140, ledgerLines: [] },
  { id: "A2", letter: "A", y: 130, ledgerLines: [] },
  { id: "B2", letter: "B", y: 120, ledgerLines: [] },
  { id: "C3", letter: "C", y: 110, ledgerLines: [] },
  { id: "D3", letter: "D", y: 100, ledgerLines: [] },
  { id: "E3", letter: "E", y:  90, ledgerLines: [] },
  { id: "F3", letter: "F", y:  80, ledgerLines: [] },
  { id: "G3", letter: "G", y:  70, ledgerLines: [] },
  { id: "A3", letter: "A", y:  60, ledgerLines: [] },
  { id: "B3", letter: "B", y:  50, ledgerLines: [] },
  { id: "C4", letter: "C", y:  40, ledgerLines: [40] },
];

type Clef = "treble" | "bass";

const CLEF_CONFIG: Record<Clef, { label: string; emoji: string; notes: NoteInfo[] }> = {
  treble: { label: "Treble Clef", emoji: "𝄞", notes: TREBLE_NOTES },
  bass:   { label: "Bass Clef",   emoji: "𝄢", notes: BASS_NOTES   },
};

const NOTE_LETTERS = ["C", "D", "E", "F", "G", "A", "B"];

function shuffled<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── Staff SVG ────────────────────────────────────────────────────────────────

const STAFF_LEFT  = 80;
const STAFF_RIGHT = 340;
const NOTE_X      = 220;

function Staff({ note, clef, state }: {
  note: NoteInfo;
  clef: Clef;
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

      {/* Clef symbol */}
      {clef === "treble" ? (
        <text x={STAFF_LEFT - 8} y={136} fontSize={92} fill="#94a3b8"
          fontFamily="serif" dominantBaseline="auto"
          style={{ userSelect: "none" }}>𝄞</text>
      ) : (
        <text x={STAFF_LEFT - 2} y={93} fontSize={52} fill="#94a3b8"
          fontFamily="serif" dominantBaseline="auto"
          style={{ userSelect: "none" }}>𝄢</text>
      )}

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

// ─── Mode select screen ───────────────────────────────────────────────────────

function ModeSelect({ onSelect }: { onSelect: (clef: Clef) => void }) {
  return (
    <div className="app mode-select-screen">
      <h1 className="title mode-title">🎵 Music Reader</h1>
      <p className="mode-subtitle">Choose a clef to practice</p>
      <div className="mode-grid">
        {(["treble", "bass"] as Clef[]).map((clef) => {
          const cfg = CLEF_CONFIG[clef];
          return (
            <button key={clef} className="mode-card" onClick={() => onSelect(clef)}>
              <span className="mode-emoji clef-emoji">{cfg.emoji}</span>
              <span className="mode-label">{cfg.label}</span>
              <span className="mode-count">{cfg.notes.length} notes</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

type GameState = "playing" | "correct" | "wrong";

function Quiz({ clef, onBack }: { clef: Clef; onBack: () => void }) {
  const cfg = CLEF_CONFIG[clef];
  const [queue]     = useState<NoteInfo[]>(() => shuffled(cfg.notes));
  const [current,   setCurrent]   = useState(0);
  const [score,     setScore]     = useState(0);
  const [gameState, setGameState] = useState<GameState>("playing");
  const [chosen,    setChosen]    = useState<string | null>(null);
  const [finished,  setFinished]  = useState(false);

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
    if (nextIdx >= queue.length) setFinished(true);
    else { setCurrent(nextIdx); setGameState("playing"); setChosen(null); }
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
          <button onClick={onBack}>Change Clef</button>
          <button className="btn-secondary" onClick={() => window.location.reload()}>Play Again</button>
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
        <div className="header-left">
          <button className="btn-back" onClick={onBack}>← Back</button>
          <h1 className="title">🎵 {cfg.label}</h1>
        </div>
        <div className="stats">
          <span>{current + 1} / {queue.length}</span>
          <span className="score-badge">Score: {score}</span>
        </div>
      </header>

      <div className={`prompt prompt--${gameState}`}>
        {gameState === "playing" && <span>What note is this?</span>}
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
              That's <strong>{chosen}</strong> — the note is <strong>{note.id}</strong>
            </span>
            <button className="btn-next" onClick={next}>Next →</button>
          </>
        )}
      </div>

      <div className="staff-card">
        <Staff note={note} clef={clef} state={staffState} />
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

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [clef, setClef] = useState<Clef | null>(null);

  if (!clef) return <ModeSelect onSelect={setClef} />;
  return <Quiz clef={clef} onBack={() => setClef(null)} />;
}
