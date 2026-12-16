// src/Slot/SlotDisplay.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import symbolMap, { symbolMeta } from "../assets/symbol-icon/symbolMap";
import { casinoAudio } from "../audio/casinoAudio";
import "./SlotDisplay.css";

const LINE_COLORS = [
  "#fbbf24",
  "#34d399",
  "#22d3ee",
  "#f472b6",
  "#fb923c",
  "#a78bfa",
];

function buildSpinStrip(symbols, finalCol) {
  const strip = [];
  for (let i = 0; i < 12; i++) {
    strip.push(symbols[Math.floor(Math.random() * symbols.length)]);
  }
  return [...finalCol, ...strip];
}

const SlotDisplay = ({
  symbols,
  results,
  spinId,
  isSpinning,
  winningSymbols = [],
  winningLines = [],
  animationSpeed = 1,
  turbo = false,
  onReelsSettled,
}) => {
  // Estado por coluna: "idle" | "spinning" | "landing"
  const [reelStates, setReelStates] = useState([
    "idle",
    "idle",
    "idle",
    "idle",
    "idle",
  ]);
  const [displayedGrid, setDisplayedGrid] = useState(results);
  const timersRef = useRef([]);
  const onSettledRef = useRef(onReelsSettled);
  onSettledRef.current = onReelsSettled;

  // Sincroniza grid inicial ou forçado sem giro
  useEffect(() => {
    if (!isSpinning) {
      setDisplayedGrid(results);
    }
  }, [results, isSpinning]);

  // Tiras aleatórias para o efeito visual de rotação
  const spinStrips = useMemo(() => {
    return Array.from({ length: 5 }, (_, col) => {
      const colSyms = [
        results?.[0]?.[col] || symbols[0],
        results?.[1]?.[col] || symbols[1],
        results?.[2]?.[col] || symbols[2],
      ];
      return buildSpinStrip(symbols, colSyms);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId]);

  useEffect(() => {
    if (!isSpinning || spinId === 0) return;

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    setReelStates(["spinning", "spinning", "spinning", "spinning", "spinning"]);

    const speedFactor = Math.max(0.25, animationSpeed) * (turbo ? 2.1 : 1);
    const baseStart = 440 / speedFactor;
    const stagger = 175 / speedFactor;

    for (let col = 0; col < 5; col++) {
      const stopAt = Math.round(baseStart + col * stagger);
      const tStop = setTimeout(() => {
        setDisplayedGrid((prev) => {
          const next = prev.map((row) => [...row]);
          for (let r = 0; r < 3; r++) {
            next[r][col] = results[r][col];
          }
          return next;
        });
        setReelStates((prev) => {
          const next = [...prev];
          next[col] = "landing";
          return next;
        });
        casinoAudio.reelStop(col);

        const tIdle = setTimeout(() => {
          setReelStates((prev) => {
            const next = [...prev];
            if (next[col] === "landing") next[col] = "idle";
            return next;
          });
        }, 260);
        timersRef.current.push(tIdle);

        if (col === 4) {
          const tDone = setTimeout(() => {
            if (onSettledRef.current) onSettledRef.current();
          }, 190);
          timersRef.current.push(tDone);
        }
      }, stopAt);

      timersRef.current.push(tStop);
    }

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinId]);

  const winningSet = useMemo(() => {
    const s = new Set();
    winningSymbols.forEach(([r, c]) => s.add(`${r}-${c}`));
    return s;
  }, [winningSymbols]);

  const hasWinners = !isSpinning && winningSet.size > 0;

  return (
    <div className={`slot-cabinet ${hasWinners ? "slot-cabinet--win" : ""}`}>
      {/* Cantoneiras ornamentais com gemas */}
      <span className="cabinet-gem cabinet-gem--tl" aria-hidden="true" />
      <span className="cabinet-gem cabinet-gem--tr" aria-hidden="true" />
      <span className="cabinet-gem cabinet-gem--bl" aria-hidden="true" />
      <span className="cabinet-gem cabinet-gem--br" aria-hidden="true" />

      <div className="slot-bezel">
        <div className="slot-window">
          {/* Sombras 3D de cilindro no topo e base */}
          <div className="slot-drum-shadow slot-drum-shadow--top" aria-hidden="true" />
          <div className="slot-drum-shadow slot-drum-shadow--bottom" aria-hidden="true" />

          {/* 5 colunas (rolos) */}
          <div className="reels-grid" role="grid" aria-label="Rolos do slot 5 por 3">
            {[0, 1, 2, 3, 4].map((col) => {
              const state = reelStates[col];
              const isColSpinning = state === "spinning";
              const isColLanding = state === "landing";

              return (
                <div
                  key={col}
                  className={`reel-column ${
                    isColSpinning ? "reel-column--spinning" : ""
                  } ${isColLanding ? "reel-column--landing" : ""}`}
                >
                  {isColSpinning ? (
                    <div
                      className="reel-strip-spinning"
                      style={{
                        animationDuration: `${Math.max(
                          0.16,
                          0.34 / (Math.max(0.4, animationSpeed) * (turbo ? 1.5 : 1))
                        )}s`,
                      }}
                    >
                      {spinStrips[col].map((sym, idx) => (
                        <div key={idx} className="reel-cell reel-cell--blur">
                          <img
                            src={symbolMap[sym]}
                            alt=""
                            draggable={false}
                            className="symbol-img"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="reel-static">
                      {[0, 1, 2].map((row) => {
                        const sym = displayedGrid?.[row]?.[col] || symbols[0];
                        const isWinner = hasWinners && winningSet.has(`${row}-${col}`);
                        const isDimmed = hasWinners && !isWinner;
                        const meta = symbolMeta[sym];

                        return (
                          <div
                            key={`${row}-${col}`}
                            className={`reel-cell ${
                              isWinner ? "reel-cell--winner" : ""
                            } ${isDimmed ? "reel-cell--dimmed" : ""}`}
                            title={meta?.name || sym}
                          >
                            {isWinner && (
                              <span
                                className="winner-halo"
                                style={{
                                  "--halo-color": meta?.accent || "#fbbf24",
                                }}
                                aria-hidden="true"
                              />
                            )}
                            <img
                              src={symbolMap[sym]}
                              alt={meta?.name || sym}
                              draggable={false}
                              className="symbol-img"
                            />
                            {meta?.tier === "legendary" && !isDimmed && (
                              <span className="legendary-spark" aria-hidden="true" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Feixes luminosos SVG nas linhas vencedoras */}
          {hasWinners && winningLines.length > 0 && (
            <svg
              className="paylines-overlay"
              viewBox="0 0 500 300"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="paylineGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {winningLines.map((line, i) => {
                const color = LINE_COLORS[i % LINE_COLORS.length];
                const points = line.positions
                  .map(([r, c]) => `${c * 100 + 50},${r * 100 + 50}`)
                  .join(" ");
                return (
                  <g key={`${line.lineIndex}-${i}`} filter="url(#paylineGlow)">
                    <polyline
                      points={points}
                      fill="none"
                      stroke={color}
                      strokeWidth="7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeOpacity="0.4"
                    />
                    <polyline
                      points={points}
                      fill="none"
                      stroke="#fffbeb"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="payline-beam"
                    />
                    {line.positions.map(([r, c], idx) => (
                      <circle
                        key={idx}
                        cx={c * 100 + 50}
                        cy={r * 100 + 50}
                        r="6"
                        fill={color}
                        stroke="#fffbeb"
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

export default SlotDisplay;
