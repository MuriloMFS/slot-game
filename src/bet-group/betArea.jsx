// src/bet-group/betArea.jsx
import React, { useState } from "react";
import { ImSpinner11 } from "react-icons/im";
import {
  IoPlaySharp,
  IoStop,
  IoFlash,
  IoAdd,
  IoRemove,
  IoRefresh,
} from "react-icons/io5";
import { casinoAudio } from "../audio/casinoAudio";
import "./betArea.css";

const BET_STEPS = [1, 2, 5, 10, 25, 50, 100];
const AUTO_OPTIONS = [5, 10, 25, 50];

const BetArea = ({
  bet,
  setBet,
  handleSpinClick,
  handleAutoPlayStart,
  handleAutoPlayStop,
  balance,
  lastWin,
  autoSpinsLeft,
  isAutoplay,
  isSpinning,
  turbo,
  setTurbo,
  onRefillBalance,
}) => {
  const [autoMenuOpen, setAutoMenuOpen] = useState(false);

  const changeBetStep = (direction) => {
    if (isSpinning) return;
    casinoAudio.click();
    const currentIdx = BET_STEPS.findIndex((v) => v >= bet);
    const idx = currentIdx === -1 ? BET_STEPS.length - 1 : currentIdx;
    const nextIdx = Math.max(0, Math.min(BET_STEPS.length - 1, idx + direction));
    const candidate = Math.min(BET_STEPS[nextIdx], Math.max(1, balance));
    setBet(Math.max(1, candidate));
  };

  const setMaxBet = () => {
    if (isSpinning || balance < 1) return;
    casinoAudio.click();
    setBet(Math.min(100, Math.floor(balance)));
  };

  const triggerAuto = (count) => {
    casinoAudio.click();
    setAutoMenuOpen(false);
    handleAutoPlayStart(count);
  };

  const canSpin = !isSpinning && bet >= 1 && bet <= 100 && bet <= balance && balance >= 1;

  return (
    <div className="casino-console">
      {/* Esquerda: Saldo + Último Ganho */}
      <div className="console-meters">
        <div className="led-meter">
          <span className="led-label">SALDO</span>
          <div className="led-value-row">
            <span className="led-value led-value--gold">
              ${balance.toLocaleString("pt-BR")}
            </span>
            {balance < 1 && !isSpinning && (
              <button
                type="button"
                className="refill-btn"
                onClick={() => {
                  casinoAudio.click();
                  onRefillBalance();
                }}
                title="Adicionar +$100 de fichas grátis"
              >
                +$100
              </button>
            )}
          </div>
        </div>

        <div className={`led-meter ${lastWin > 0 ? "led-meter--win" : ""}`}>
          <span className="led-label">GANHO</span>
          <span className="led-value led-value--win">
            ${lastWin.toLocaleString("pt-BR")}
          </span>
        </div>
      </div>

      {/* Centro: Controle de Aposta + Botão SPIN */}
      <div className="console-center">
        <div className="bet-stepper">
          <span className="led-label">APOSTA</span>
          <div className="bet-stepper-row">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => changeBetStep(-1)}
              disabled={isSpinning || bet <= 1}
              aria-label="Diminuir aposta"
            >
              <IoRemove />
            </button>

            <span className="bet-readout">${bet}</span>

            <button
              type="button"
              className="stepper-btn"
              onClick={() => changeBetStep(1)}
              disabled={isSpinning || bet >= Math.min(100, balance)}
              aria-label="Aumentar aposta"
            >
              <IoAdd />
            </button>

            <button
              type="button"
              className="max-bet-btn"
              onClick={setMaxBet}
              disabled={isSpinning || balance < 1}
              title="Aposta máxima (até $100)"
            >
              MAX
            </button>
          </div>
        </div>

        <button
          type="button"
          className={`spin-medallion ${isSpinning ? "spin-medallion--spinning" : ""}`}
          onClick={handleSpinClick}
          disabled={!canSpin}
          aria-label="Girar rolos (Espaço)"
          title="Girar (Espaço)"
        >
          <span className="spin-ring" aria-hidden="true" />
          <span className="spin-core">
            {isSpinning ? (
              <ImSpinner11 className="spin-glyph spin-glyph--rotating" />
            ) : (
              <IoPlaySharp className="spin-glyph spin-glyph--play" />
            )}
            <span className="spin-caption">
              {isSpinning ? "GIRANDO" : "GIRAR"}
            </span>
          </span>
        </button>
      </div>

      {/* Direita: Turbo + Autoplay */}
      <div className="console-actions">
        <button
          type="button"
          className={`console-pill-btn ${turbo ? "console-pill-btn--active" : ""}`}
          onClick={() => {
            casinoAudio.click();
            setTurbo((prev) => !prev);
          }}
          title="Modo Turbo (giro mais rápido)"
        >
          <IoFlash />
          <span>TURBO</span>
        </button>

        <div className="autoplay-wrap">
          {isAutoplay ? (
            <button
              type="button"
              className="console-pill-btn console-pill-btn--stop"
              onClick={() => {
                casinoAudio.click();
                handleAutoPlayStop();
              }}
            >
              <IoStop />
              <span>PARAR ({autoSpinsLeft})</span>
            </button>
          ) : (
            <button
              type="button"
              className={`console-pill-btn ${autoMenuOpen ? "console-pill-btn--active" : ""}`}
              onClick={() => {
                casinoAudio.click();
                setAutoMenuOpen((prev) => !prev);
              }}
              disabled={balance < bet}
            >
              <IoRefresh />
              <span>AUTO</span>
            </button>
          )}

          {autoMenuOpen && !isAutoplay && (
            <div className="autoplay-popover">
              <span className="autoplay-title">GIROS AUTOMÁTICOS</span>
              <div className="autoplay-grid">
                {AUTO_OPTIONS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    className="autoplay-opt"
                    onClick={() => triggerAuto(count)}
                  >
                    {count}×
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BetArea;
