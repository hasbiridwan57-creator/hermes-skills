// Word-timed captions from the faster-whisper transcript (words.json).
// Karaoke style: the line stays up while its words are spoken, the active word is highlighted.
// Kept inside the safe band (y 1430..1560 of 1920) so it never covers the characters.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FPS } from "./story";
import WORDS from "./words.json";

type Word = { w: string; s: number; e: number };
const WORDS_ = WORDS as Word[];

const MAX_CHARS = 30;
const MAX_WORDS = 5;

type Line = { words: Word[]; s: number; e: number };

const buildLines = (): Line[] => {
  const lines: Line[] = [];
  let cur: Word[] = [];
  let chars = 0;
  for (const w of WORDS_) {
    const next = chars + (cur.length ? 1 : 0) + w.w.length;
    if (cur.length && (next > MAX_CHARS || cur.length >= MAX_WORDS)) {
      lines.push({ words: cur, s: cur[0].s, e: w.s });
      cur = [];
      chars = 0;
    }
    cur.push(w);
    chars += (cur.length > 1 ? 1 : 0) + w.w.length;
  }
  if (cur.length) lines.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e + 0.4 });
  return lines;
};

export const LINES = buildLines();

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // last line that has started
  let i = 0;
  while (i + 1 < LINES.length && t >= LINES[i + 1].s) i++;
  const line = LINES[i];
  if (!line || t > line.e + 0.25) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 1430,
          height: 130,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: "0 0.34em",
          fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif",
          fontWeight: 800,
          fontSize: 62,
          lineHeight: 1.22,
          letterSpacing: "0.01em",
          color: "#ffffff",
          textTransform: "none",
        }}
      >
        {line.words.map((w, k) => {
          const active = t >= w.s - 0.04 && t <= w.e + 0.06;
          const said = t > w.e;
          return (
            <span
              key={k}
              style={{
                color: active ? "#ffe066" : said ? "#ffffff" : "#e8edf2",
                opacity: active ? 1 : said ? 0.96 : 0.9,
                transform: active ? "translateY(-3px) scale(1.06)" : "none",
                textShadow:
                  "0 2px 0 rgba(20,24,30,0.95), 2px 0 0 rgba(20,24,30,0.95), -2px 0 0 rgba(20,24,30,0.95), 0 -2px 0 rgba(20,24,30,0.95), 0 6px 14px rgba(0,0,0,0.55)",
                WebkitTextStroke: "1px rgba(20,24,30,0.65)",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
