// src/components/PaytableModal.jsx
import React, { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import symbolMap, { symbolMeta } from "../assets/symbol-icon/symbolMap";
import paytable from "../math/slot-pays/payTables";
import paylines from "../math/slot-pays/payLines";
import "./PaytableModal.css";

const PaytableModal = ({ bet, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const entries = Object.entries(paytable).sort(
    ([, a], [, b]) => (b[5] || 0) - (a[5] || 0)
  );

  return (
    <div
      className="casino-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tabela de pagamentos"
    >
      <div className="paytable-modal" onClick={(e) => e.stopPropagation()}>
        <div className="paytable-header">
          <div>
            <span className="paytable-kicker">REGRAS &amp; PRÊMIOS</span>
            <h2 className="paytable-title">Tabela de Pagamentos</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Fechar tabela de pagamentos"
          >
            <IoClose />
          </button>
        </div>

        <div className="paytable-body">
          <p className="paytable-note">
            Valores exibidos para a aposta atual de{" "}
            <strong>${bet}</strong> · 14 linhas de pagamento (horizontais e verticais).
          </p>

          <div className="paytable-grid">
            {entries.map(([key, pays]) => {
              const meta = symbolMeta[key];
              return (
                <div
                  key={key}
                  className={`paytable-card paytable-card--${meta?.tier || "common"}`}
                >
                  <div className="paytable-symbol-wrap">
                    <img src={symbolMap[key]} alt={meta?.name || key} />
                  </div>
                  <div className="paytable-info">
                    <span className="paytable-tier">{meta?.tierLabel}</span>
                    <h3 className="paytable-name">{meta?.name || key}</h3>
                    <div className="paytable-rows">
                      {[5, 4, 3].map((count) => (
                        <div key={count} className="paytable-row">
                          <span className="pay-count">{count}×</span>
                          <span className="pay-val">
                            ${((pays[count] || 0) * bet).toLocaleString("pt-BR")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="paylines-section">
            <h3>Linhas de Pagamento ({paylines.length})</h3>
            <div className="paylines-mini-grid">
              {paylines.map((line, idx) => {
                const active = new Set(line.map(([r, c]) => `${r}-${c}`));
                return (
                  <div key={idx} className="mini-line-card">
                    <span className="mini-line-num">#{idx + 1}</span>
                    <div className="mini-matrix">
                      {[0, 1, 2].map((r) =>
                        [0, 1, 2, 3, 4].map((c) => (
                          <span
                            key={`${r}-${c}`}
                            className={`mini-dot ${
                              active.has(`${r}-${c}`) ? "mini-dot--on" : ""
                            }`}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaytableModal;
