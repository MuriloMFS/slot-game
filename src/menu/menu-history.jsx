// src/menu/menu-history.jsx
import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import symbolMap from "../assets/symbol-icon/symbolMap";
import "./menu-history.css";

const MenuHistory = ({ history, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const totalSpins = history.length;
  const totalWon = history.reduce((acc, item) => acc + (item.winAmount || 0), 0);
  const biggestWin = history.reduce(
    (max, item) => Math.max(max, item.winAmount || 0),
    0
  );

  return (
    <div
      className="history-drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Histórico de jogadas"
    >
      <aside className="menu-history" onClick={(e) => e.stopPropagation()}>
        <div className="history-header">
          <div>
            <span className="history-kicker">REGISTRO DE GIROS</span>
            <h2>Histórico</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar histórico"
          >
            <IoClose />
          </button>
        </div>

        <div className="history-summary">
          <div className="history-stat">
            <span>GIROS</span>
            <strong>{totalSpins}</strong>
          </div>
          <div className="history-stat">
            <span>TOTAL GANHO</span>
            <strong className="stat-gold">${totalWon.toLocaleString("pt-BR")}</strong>
          </div>
          <div className="history-stat">
            <span>MAIOR PRÊMIO</span>
            <strong className="stat-green">${biggestWin.toLocaleString("pt-BR")}</strong>
          </div>
        </div>

        <div className="history-list">
          {history.length === 0 ? (
            <div className="history-empty">
              Nenhum giro registrado ainda. Aperte <strong>GIRAR</strong> para começar!
            </div>
          ) : (
            history.map((item, index) => {
              const net = (item.winAmount || 0) - (item.betAmount || 0);
              const isWin = (item.winAmount || 0) > 0;
              return (
                <div
                  key={item.id || index}
                  className={`history-card ${isWin ? "history-card--win" : ""}`}
                >
                  <div className="history-card-top">
                    <span className="history-order-number">
                      Giro #{history.length - index}
                    </span>
                    <span className="history-time">{item.timestamp}</span>
                  </div>

                  <div className="history-details">
                    <span>
                      Aposta: <strong>${item.betAmount}</strong>
                    </span>
                    <span>
                      Prêmio:{" "}
                      <strong className={isWin ? "stat-gold" : ""}>
                        ${item.winAmount}
                      </strong>
                    </span>
                    <span className={net >= 0 ? "stat-green" : "stat-loss"}>
                      {net >= 0 ? `+$${net}` : `-$${Math.abs(net)}`}
                    </span>
                  </div>

                  {/* Mini matriz 3x5 com ícones reais */}
                  <div className="history-mini-grid">
                    {item.grid.map((row, rIdx) =>
                      row.map((sym, cIdx) => (
                        <div key={`${rIdx}-${cIdx}`} className="history-mini-cell">
                          {symbolMap[sym] ? (
                            <img src={symbolMap[sym]} alt="" />
                          ) : (
                            <span>•</span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};

export default MenuHistory;
