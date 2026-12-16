// src/components/WinCelebration.jsx
import React, { useEffect, useState } from "react";
import "./WinCelebration.css";

const TIERS = {
  jackpot: { title: "GRAND JACKPOT", subtitle: "TESOURO DO JAGUAR", cls: "win-tier--jackpot" },
  mega: { title: "MEGA WIN", subtitle: "OURO DE EL DORADO", cls: "win-tier--mega" },
  big: { title: "BIG WIN", subtitle: "VITÓRIA ÉPICA", cls: "win-tier--big" },
};

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 37) % 92)}%`,
  delay: `${(i % 8) * 0.14}s`,
  duration: `${1.5 + (i % 5) * 0.3}s`,
  size: `${10 + (i % 4) * 5}px`,
}));

const WinCelebration = ({ amount, multiplier, onClose }) => {
  const [displayValue, setDisplayValue] = useState(0);

  const tierKey =
    multiplier >= 50 ? "jackpot" : multiplier >= 25 ? "mega" : "big";
  const tier = TIERS[tierKey];

  useEffect(() => {
    let raf;
    const duration = Math.min(1800, 700 + multiplier * 20);
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(amount * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const autoHide = setTimeout(onClose, 3400);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(autoHide);
    };
  }, [amount, multiplier, onClose]);

  return (
    <div
      className={`win-celebration-backdrop ${tier.cls}`}
      onClick={onClose}
      role="status"
      aria-live="assertive"
    >
      <div className="win-sunburst" aria-hidden="true" />
      <div className="win-particles" aria-hidden="true">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            className="win-coin-spark"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
              width: p.size,
              height: p.size,
            }}
          />
        ))}
      </div>

      <div className="win-banner-card">
        <span className="win-banner-sub">{tier.subtitle}</span>
        <h2 className="win-banner-title">{tier.title}</h2>
        <div className="win-banner-amount">
          +${displayValue.toLocaleString("pt-BR")}
        </div>
        <span className="win-banner-mult">{multiplier}× APOSTA</span>
        <span className="win-banner-hint">Clique para continuar</span>
      </div>
    </div>
  );
};

export default WinCelebration;
