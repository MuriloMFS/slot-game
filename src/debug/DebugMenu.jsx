// src/debug/DebugMenu.jsx
import React, { useState } from "react";
import "./DebugMenu.css";

const DebugMenu = ({
  addFunds,
  forceWin,
  forceJackpot,
  forceLose,
  removeFunds,
  gameState,
  setAnimationSpeed,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [fundsToModify, setFundsToModify] = useState(100);
  const [animationSpeed, setLocalAnimationSpeed] = useState(1);

  const handleAddFunds = () => {
    const amt = Math.abs(parseInt(fundsToModify, 10) || 0);
    if (amt > 0) addFunds(amt);
  };

  const handleRemoveFunds = () => {
    const amt = Math.abs(parseInt(fundsToModify, 10) || 0);
    if (amt > 0) removeFunds(amt);
  };

  const handleAnimationSpeedChange = (e) => {
    const speed = parseFloat(e.target.value) || 1;
    setLocalAnimationSpeed(speed);
    setAnimationSpeed(speed);
  };

  return (
    <div className={`debug-menu ${isOpen ? "open" : ""}`}>
      <div className="debug-menu-content">
        <span className="debug-kicker">PAINEL DEV / QA</span>

        <div className="debug-btn-stack">
          <button
            type="button"
            className="debug-btn debug-btn--gold"
            onClick={forceJackpot}
            disabled={gameState.isSpinning}
          >
            Forçar Jackpot
          </button>
          <button
            type="button"
            className="debug-btn debug-btn--win"
            onClick={forceWin}
            disabled={gameState.isSpinning}
          >
            Forçar Vitória
          </button>
          <button
            type="button"
            className="debug-btn"
            onClick={forceLose}
            disabled={gameState.isSpinning}
          >
            Forçar Derrota
          </button>
        </div>

        <div className="funds-control">
          <label htmlFor="debug-funds">Ajustar Saldo</label>
          <input
            id="debug-funds"
            type="number"
            min="1"
            value={fundsToModify}
            onChange={(e) => setFundsToModify(e.target.value)}
          />
          <div className="funds-row">
            <button type="button" className="debug-btn" onClick={handleAddFunds}>
              + Saldo
            </button>
            <button type="button" className="debug-btn" onClick={handleRemoveFunds}>
              − Saldo
            </button>
          </div>
        </div>

        <div className="animation-speed-control">
          <label htmlFor="animation-speed">
            Velocidade: <strong>{animationSpeed.toFixed(1)}×</strong>
          </label>
          <input
            type="range"
            id="animation-speed"
            min="0.4"
            max="2.5"
            step="0.1"
            value={animationSpeed}
            onChange={handleAnimationSpeedChange}
          />
        </div>

        <div className="game-state-viewer">
          <div>Saldo: <strong>${gameState.balance}</strong></div>
          <div>Último ganho: <strong>${gameState.lastWin}</strong></div>
          <div>Status: <strong>{gameState.isSpinning ? "Girando" : "Pronto"}</strong></div>
        </div>
      </div>

      <button
        type="button"
        className="debug-menu-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        title="Painel Debug / QA"
      >
        {isOpen ? "‹" : "DEV"}
      </button>
    </div>
  );
};

export default DebugMenu;
