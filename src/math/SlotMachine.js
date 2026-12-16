// src/math/SlotMachine.js

const JACKPOT_SYMBOL = "cabecaJaguarDourada";

class SlotMachine {
  constructor(
    symbols,
    paytable,
    paylines,
    wildSymbol = null,
    scatterSymbol = null,
    rows = 3,
    columns = 5
  ) {
    this.symbols = symbols;
    this.paytable = paytable;
    this.paylines = paylines;
    this.wildSymbol = wildSymbol;
    this.scatterSymbol = scatterSymbol;
    this.rows = rows;
    this.columns = columns;
  }

  generateSpinResult(forceFlag = null) {
    // Forçar Jackpot completo
    if (forceFlag === "jackpot") {
      return Array.from({ length: this.rows }, () =>
        Array.from({ length: this.columns }, () => JACKPOT_SYMBOL)
      );
    }

    // Forçar Vitória garantida (linha do meio cheia com símbolo alto)
    if (forceFlag === true) {
      const highSymbols = [
        "cabecaJaguarDourada",
        "chamaMistica",
        "cocarCerimonial",
        "cristalTurquesa",
      ];
      const chosen =
        highSymbols[Math.floor(Math.random() * highSymbols.length)];
      const grid = Array.from({ length: this.rows }, () =>
        Array.from({ length: this.columns }, () => this.getRandomSymbol())
      );
      grid[1].fill(chosen);
      return grid;
    }

    // Forçar Derrota garantida (sem nenhuma linha vencedora)
    if (forceFlag === false) {
      for (let attempt = 0; attempt < 30; attempt++) {
        const candidate = Array.from({ length: this.rows }, () =>
          Array.from({ length: this.columns }, () => this.getRandomSymbol())
        );
        if (this.checkWin(candidate, 1).totalWin === 0) {
          return candidate;
        }
      }
      // Fallback determinístico sem 3 iguais em nenhuma payline
      return [
        [this.symbols[0], this.symbols[1], this.symbols[2], this.symbols[3], this.symbols[4]],
        [this.symbols[5], this.symbols[6], this.symbols[7], this.symbols[8], this.symbols[9]],
        [this.symbols[10], this.symbols[11], this.symbols[12], this.symbols[13], this.symbols[0]],
      ];
    }

    // Lógica normal de probabilidades
    const random = Math.random() * 100;
    let grid = Array.from({ length: this.rows }, () =>
      Array(this.columns).fill(null)
    );

    const fillRemaining = () => {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.columns; c++) {
          if (!grid[r][c]) {
            grid[r][c] = this.getRandomSymbol();
          }
        }
      }
    };

    if (random < 0.5) {
      grid = grid.map((row) => row.map(() => JACKPOT_SYMBOL));
    } else if (random < 2.2) {
      const symbol = this.getRandomSymbol();
      const randRow = Math.floor(Math.random() * this.rows);
      const randCol = Math.floor(Math.random() * this.columns);
      grid[randRow].fill(symbol);
      grid.forEach((row) => (row[randCol] = symbol));
    } else if (random < 6) {
      const symbol = this.getRandomSymbol();
      const randRow = Math.floor(Math.random() * this.rows);
      grid[randRow].fill(symbol);
    } else if (random < 10) {
      const symbol = this.getRandomSymbol();
      const randCol = Math.floor(Math.random() * this.columns);
      grid.forEach((row) => (row[randCol] = symbol));
    } else if (random < 16) {
      const symbol = this.getRandomSymbol();
      const randRow = Math.floor(Math.random() * this.rows);
      grid[randRow].fill(symbol, 0, 4);
    } else if (random < 30) {
      const symbol = this.getRandomSymbol();
      const randRow = Math.floor(Math.random() * this.rows);
      grid[randRow].fill(symbol, 0, 3);
    } else {
      grid = grid.map((row) => row.map(() => this.getRandomSymbol()));
    }

    fillRemaining();
    return grid;
  }

  spin(forceFlag = null) {
    return this.generateSpinResult(forceFlag);
  }

  getRandomSymbol() {
    return this.symbols[Math.floor(Math.random() * this.symbols.length)];
  }

  checkWin(reels, betAmount) {
    let totalWin = 0;
    const winningMap = new Map();
    const winningLines = [];

    this.paylines.forEach((payline, lineIndex) => {
      const symbolsOnLine = payline.map(([row, col]) => reels[row][col]);
      let count = 1;
      let lastSymbol = symbolsOnLine[0];
      let positions = [payline[0]];

      const flushMatch = () => {
        if (this.paytable[lastSymbol] && this.paytable[lastSymbol][count]) {
          const multiplier = this.paytable[lastSymbol][count];
          const payout = multiplier * betAmount;
          totalWin += payout;
          positions.forEach(([r, c]) => winningMap.set(`${r}-${c}`, [r, c]));
          winningLines.push({
            lineIndex,
            symbol: lastSymbol,
            count,
            multiplier,
            payout,
            positions: [...positions],
          });
        }
      };

      for (let i = 1; i < symbolsOnLine.length; i++) {
        const symbol = symbolsOnLine[i];
        if (symbol === lastSymbol) {
          count++;
          positions.push(payline[i]);
        } else {
          flushMatch();
          count = 1;
          positions = [payline[i]];
        }
        lastSymbol = symbol;
      }

      flushMatch();
    });

    const winningSymbols = Array.from(winningMap.values());
    return { totalWin, winningSymbols, winningLines };
  }
}

export default SlotMachine;
