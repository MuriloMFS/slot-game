// src/Slot/hook/useSlotMachine.jsx
import { useState, useRef } from "react";
import SlotMachineClass from "../../math/SlotMachine";

function buildInitialGrid(symbols) {
  // Grade inicial variada e visualmente rica (sem repetir o mesmo símbolo 15x)
  const layout = [
    [0, 3, 1, 5, 2],
    [4, 8, 0, 7, 6],
    [10, 11, 12, 9, 13],
  ];
  return layout.map((row) =>
    row.map((idx) => symbols[idx % symbols.length])
  );
}

const useSlotMachine = (
  initialBalance,
  betAmount,
  symbols,
  paytable,
  paylines,
  wildSymbol = null,
  scatterSymbol = null
) => {
  const [balance, setBalance] = useState(initialBalance);
  const [lastWin, setLastWin] = useState(0);
  const [results, setResults] = useState(() => buildInitialGrid(symbols));
  const [isSpinning, setIsSpinning] = useState(false);
  const [history, setHistory] = useState([]);
  const slotMachineRef = useRef(null);

  if (!slotMachineRef.current) {
    slotMachineRef.current = new SlotMachineClass(
      symbols,
      paytable,
      paylines,
      wildSymbol,
      scatterSymbol
    );
  }

  return {
    balance,
    setBalance,
    lastWin,
    setLastWin,
    results,
    setResults,
    isSpinning,
    setIsSpinning,
    history,
    setHistory,
    slotMachineRef,
  };
};

export default useSlotMachine;
