// src/App.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  IoInformationCircleOutline,
  IoTimeOutline,
  IoVolumeHigh,
  IoVolumeMute,
} from "react-icons/io5";
import SlotDisplay from "./Slot/SlotDisplay";
import MenuHistory from "./menu/menu-history";
import DebugMenu from "./debug/DebugMenu";
import useSlotMachine from "./Slot/hook/useSlotMachine";
import { symbols } from "./assets/symbol-icon/symbols";
import paytable from "./math/slot-pays/payTables";
import paylines from "./math/slot-pays/payLines";
import BetArea from "./bet-group/betArea";
import Snackbar from "./components/Snackbar";
import PaytableModal from "./components/PaytableModal";
import WinCelebration from "./components/WinCelebration";
import { casinoAudio } from "./audio/casinoAudio";
import "./App.css";

const AMBIENT_EMBERS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 23) % 90)}%`,
  delay: `${(i % 7) * 1.1}s`,
  duration: `${7 + (i % 5) * 1.6}s`,
  size: `${3 + (i % 3) * 2}px`,
}));

const App = () => {
  const [bet, setBet] = useState(5);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isPaytableOpen, setIsPaytableOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [turbo, setTurbo] = useState(false);

  const [spinId, setSpinId] = useState(0);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [winningSymbols, setWinningSymbols] = useState([]);
  const [winningLines, setWinningLines] = useState([]);
  const [winBanner, setWinBanner] = useState(null);
  const [celebration, setCelebration] = useState(null);

  const [isAutoplay, setIsAutoplay] = useState(false);
  const [autoSpinsLeft, setAutoSpinsLeft] = useState(0);

  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarType, setSnackbarType] = useState("info");

  const {
    balance,
    setBalance,
    lastWin,
    setLastWin,
    results,
    setResults,
    isSpinning,
    setIsSpinning,
    history,
    slotMachineRef,
    setHistory,
  } = useSlotMachine(250, bet, symbols, paytable, paylines);

  // Refs sempre atualizadas para evitar stale closures em autoplay e timers
  const stateRef = useRef({ balance, bet, isSpinning, turbo });
  stateRef.current = { balance, bet, isSpinning, turbo };

  const autoplayRef = useRef({ active: false, remaining: 0 });
  const pendingSpinRef = useRef(null);
  const autoTimerRef = useRef(null);
  const snackTimerRef = useRef(null);

  useEffect(() => {
    casinoAudio.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (balance <= 0) {
      setBet(1);
    } else if (bet > balance) {
      setBet(Math.max(1, Math.floor(balance)));
    }
  }, [balance, bet]);

  useEffect(() => {
    return () => {
      clearTimeout(autoTimerRef.current);
      clearTimeout(snackTimerRef.current);
    };
  }, []);

  const showSnackbar = useCallback((message, type = "info") => {
    clearTimeout(snackTimerRef.current);
    setSnackbarMessage(message);
    setSnackbarType(type);
    snackTimerRef.current = setTimeout(() => {
      setSnackbarMessage("");
    }, 2800);
  }, []);

  const stopAutoPlay = useCallback(() => {
    clearTimeout(autoTimerRef.current);
    autoplayRef.current = { active: false, remaining: 0 };
    setIsAutoplay(false);
    setAutoSpinsLeft(0);
  }, []);

  const executeSpin = useCallback(
    (forceFlag = null) => {
      const { balance: curBal, bet: curBet, isSpinning: spinning } = stateRef.current;
      if (spinning) return;

      if (forceFlag === null && curBal < curBet) {
        casinoAudio.error();
        showSnackbar("Saldo insuficiente. Recarregue fichas ou reduza a aposta.", "error");
        stopAutoPlay();
        return;
      }

      clearTimeout(autoTimerRef.current);
      setCelebration(null);
      setWinBanner(null);
      setWinningSymbols([]);
      setWinningLines([]);

      if (forceFlag === null) {
        setBalance((prev) => prev - curBet);
      }

      const nextGrid = slotMachineRef.current.spin(forceFlag);
      const winResult = slotMachineRef.current.checkWin(nextGrid, curBet);

      pendingSpinRef.current = {
        grid: nextGrid,
        winResult,
        betUsed: curBet,
      };

      casinoAudio.spinStart();
      setResults(nextGrid);
      setIsSpinning(true);
      setSpinId((id) => id + 1);
    },
    [setBalance, setIsSpinning, setResults, showSnackbar, slotMachineRef, stopAutoPlay]
  );

  const handleReelsSettled = useCallback(() => {
    const pending = pendingSpinRef.current;
    if (!pending) {
      setIsSpinning(false);
      return;
    }
    pendingSpinRef.current = null;

    const { grid, winResult, betUsed } = pending;
    const totalWin = winResult.totalWin || 0;
    const multiplier = betUsed > 0 ? Math.round((totalWin / betUsed) * 10) / 10 : 0;

    setLastWin(totalWin);
    if (totalWin > 0) {
      setBalance((prev) => prev + totalWin);
      setWinningSymbols(winResult.winningSymbols);
      setWinningLines(winResult.winningLines);
      setWinBanner({
        amount: totalWin,
        lines: winResult.winningLines.length,
        multiplier,
      });
      casinoAudio.win(multiplier);

      if (multiplier >= 10) {
        setCelebration({ amount: totalWin, multiplier });
      }
    }

    const historyItem = {
      id: `${Date.now()}-${Math.random()}`,
      grid,
      betAmount: betUsed,
      winAmount: totalWin,
      timestamp: new Date().toLocaleTimeString("pt-BR"),
    };
    setHistory((prev) => [historyItem, ...prev.slice(0, 49)]);
    setIsSpinning(false);

    // Continua Autoplay se ativo
    if (autoplayRef.current.active) {
      const nextRemaining = autoplayRef.current.remaining - 1;
      autoplayRef.current.remaining = nextRemaining;
      setAutoSpinsLeft(nextRemaining);

      if (nextRemaining > 0) {
        const delay = totalWin >= betUsed * 10 ? 2400 : totalWin > 0 ? 1150 : stateRef.current.turbo ? 320 : 620;
        autoTimerRef.current = setTimeout(() => {
          if (autoplayRef.current.active) {
            executeSpin(null);
          }
        }, delay);
      } else {
        stopAutoPlay();
      }
    }
  }, [executeSpin, setBalance, setHistory, setIsSpinning, setLastWin, stopAutoPlay]);

  const startAutoPlay = useCallback(
    (count) => {
      if (stateRef.current.isSpinning || count < 1) return;
      if (stateRef.current.balance < stateRef.current.bet) {
        casinoAudio.error();
        showSnackbar("Saldo insuficiente para Autoplay.", "error");
        return;
      }
      autoplayRef.current = { active: true, remaining: count };
      setIsAutoplay(true);
      setAutoSpinsLeft(count);
      executeSpin(null);
    },
    [executeSpin, showSnackbar]
  );

  // Atalho de teclado: Espaço gira os rolos
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code !== "Space") return;
      if (isPaytableOpen || isHistoryOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON") return;
      e.preventDefault();
      if (celebration) {
        setCelebration(null);
        return;
      }
      executeSpin(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [celebration, executeSpin, isHistoryOpen, isPaytableOpen]);

  return (
    <div className="casino-stage">
      {/* Vinheta atmosférica + partículas douradas sutis */}
      <div className="stage-vignette" aria-hidden="true" />
      <div className="ambient-embers" aria-hidden="true">
        {AMBIENT_EMBERS.map((e) => (
          <span
            key={e.id}
            className="ember-dot"
            style={{
              left: e.left,
              animationDelay: e.delay,
              animationDuration: e.duration,
              width: e.size,
              height: e.size,
            }}
          />
        ))}
      </div>

      {/* Painel Dev/QA recolhido na borda esquerda */}
      <DebugMenu
        addFunds={(amount) => {
          setBalance((prev) => prev + amount);
          showSnackbar(`+$${amount} adicionados ao saldo.`, "info");
        }}
        removeFunds={(amount) => setBalance((prev) => Math.max(0, prev - amount))}
        gameState={{ balance, lastWin, isSpinning }}
        setAnimationSpeed={setAnimationSpeed}
        forceJackpot={() => executeSpin("jackpot")}
        forceWin={() => executeSpin(true)}
        forceLose={() => executeSpin(false)}
      />

      {/* Barra Superior: Logo + Utilitários */}
      <header className="casino-topbar">
        <div className="brand-crest">
          <span className="brand-kicker">EL DORADO CASINO</span>
          <h1 className="brand-title">TEMPLO DO JAGUAR</h1>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="top-icon-btn"
            onClick={() => {
              casinoAudio.click();
              setIsPaytableOpen(true);
            }}
            title="Tabela de Pagamentos"
          >
            <IoInformationCircleOutline />
            <span>Prêmios</span>
          </button>

          <button
            type="button"
            className="top-icon-btn"
            onClick={() => {
              casinoAudio.click();
              setIsHistoryOpen(true);
            }}
            title="Histórico de Jogadas"
          >
            <IoTimeOutline />
            <span>Histórico</span>
            {history.length > 0 && (
              <span className="top-badge">{history.length}</span>
            )}
          </button>

          <button
            type="button"
            className={`top-icon-btn top-icon-btn--square ${isMuted ? "top-icon-btn--muted" : ""}`}
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? "Ativar som" : "Silenciar som"}
            title={isMuted ? "Ativar som" : "Silenciar som"}
          >
            {isMuted ? <IoVolumeMute /> : <IoVolumeHigh />}
          </button>
        </div>
      </header>

      {/* Área Central: Medidores de Jackpot + Gabinete 5×3 + Banner de Ganho */}
      <main className="casino-main">
        {/* Faixa de Jackpots dinâmica pela aposta */}
        <div className="jackpot-strip" aria-label="Prêmios máximos da aposta atual">
          <div className="jackpot-pill jackpot-pill--minor">
            <span className="jp-tier">MINOR · 60×</span>
            <span className="jp-val">${(bet * 60).toLocaleString("pt-BR")}</span>
          </div>
          <div className="jackpot-pill jackpot-pill--grand">
            <span className="jp-tier">GRAND JACKPOT · 100×</span>
            <span className="jp-val">${(bet * 100).toLocaleString("pt-BR")}</span>
          </div>
          <div className="jackpot-pill jackpot-pill--major">
            <span className="jp-tier">MAJOR · 80×</span>
            <span className="jp-val">${(bet * 80).toLocaleString("pt-BR")}</span>
          </div>
        </div>

        {/* Gabinete Maia 5×3 */}
        <SlotDisplay
          symbols={symbols}
          results={results}
          spinId={spinId}
          isSpinning={isSpinning}
          winningSymbols={winningSymbols}
          winningLines={winningLines}
          animationSpeed={animationSpeed}
          turbo={turbo}
          onReelsSettled={handleReelsSettled}
        />

        {/* Faixa de feedback de vitória / status */}
        <div className="win-status-bar" aria-live="polite">
          {winBanner ? (
            <div className="win-pill">
              <span className="win-pill-label">
                VITÓRIA · {winBanner.lines}{" "}
                {winBanner.lines === 1 ? "LINHA" : "LINHAS"}
              </span>
              <span className="win-pill-amount">
                +${winBanner.amount.toLocaleString("pt-BR")}
              </span>
            </div>
          ) : (
            <span className="idle-hint">
              14 LINHAS DE PAGAMENTO · PRESSIONE <strong>ESPAÇO</strong> PARA GIRAR
            </span>
          )}
        </div>
      </main>

      {/* Console Inferior de Apostas */}
      <footer className="casino-footer">
        <BetArea
          bet={bet}
          setBet={setBet}
          handleSpinClick={() => executeSpin(null)}
          handleAutoPlayStart={startAutoPlay}
          handleAutoPlayStop={stopAutoPlay}
          balance={balance}
          lastWin={lastWin}
          autoSpinsLeft={autoSpinsLeft}
          isAutoplay={isAutoplay}
          isSpinning={isSpinning}
          turbo={turbo}
          setTurbo={setTurbo}
          onRefillBalance={() => {
            setBalance((prev) => prev + 100);
            showSnackbar("+$100 fichas grátis creditadas!", "success");
          }}
        />
      </footer>

      {/* Modais & Overlays */}
      {isPaytableOpen && (
        <PaytableModal bet={bet} onClose={() => setIsPaytableOpen(false)} />
      )}

      {isHistoryOpen && (
        <MenuHistory
          history={history}
          onClose={() => setIsHistoryOpen(false)}
        />
      )}

      {celebration && (
        <WinCelebration
          amount={celebration.amount}
          multiplier={celebration.multiplier}
          onClose={() => setCelebration(null)}
        />
      )}

      {snackbarMessage && (
        <Snackbar message={snackbarMessage} type={snackbarType} />
      )}
    </div>
  );
};

export default App;
