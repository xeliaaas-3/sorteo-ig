"use client";
import { useState, useEffect, useRef } from "react";

const PRIZES = [
  { label: "1° Premio", amount: "Gs. 1.000.000", color: "#FFD700", glow: "#FFD70066" },
  { label: "2° Premio", amount: "Gs. 500.000",   color: "#C0C0C0", glow: "#C0C0C066" },
  { label: "3° Premio", amount: "Gs. 300.000",   color: "#CD7F32", glow: "#CD7F3266" },
];

function parseParticipants(raw) {
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const map = {};
  for (const line of lines) {
    const match = line.match(/^@?([\w.]+)\s*(.*)?$/);
    if (!match) continue;
    const user = match[1].toLowerCase();
    const comment = match[2]?.trim() || "";
    if (!map[user]) map[user] = { username: user, comments: [] };
    if (comment) map[user].comments.push(comment);
  }
  return Object.values(map);
}

function weightedPool(participants) {
  const pool = [];
  for (const p of participants) {
    const weight = Math.max(1, p.comments.length);
    for (let i = 0; i < weight; i++) pool.push(p.username);
  }
  return pool;
}

function Confetti({ active }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      r: Math.random() * 8 + 4,
      d: Math.random() * 6 + 2,
      color: ["#FFD700","#FFF","#C0C0C0","#FF6B6B","#00D4FF"][Math.floor(Math.random()*5)],
      tilt: Math.random() * 10 - 10,
      tiltSpeed: Math.random() * 0.2 + 0.1,
      angle: 0,
    }));
    let frame;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.angle += p.tiltSpeed;
        p.tilt = Math.sin(p.angle) * 15;
        p.y += p.d;
        p.x += Math.sin(p.angle) * 1.5;
        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.ellipse(p.x, p.y, p.r, p.r / 2, (p.tilt * Math.PI) / 180, 0, 2 * Math.PI);
        ctx.fill();
        if (p.y > canvas.height) { p.y = -10; p.x = Math.random() * canvas.width; }
      });
      frame = requestAnimationFrame(draw);
    }
    draw();
    const t = setTimeout(() => cancelAnimationFrame(frame), 5000);
    return () => { cancelAnimationFrame(frame); clearTimeout(t); };
  }, [active]);
  if (!active) return null;
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />;
}

function SlotReel({ spinning, finalName }) {
  const [display, setDisplay] = useState("@usuario");
  const names = ["@maria_g","@juan_p","@sofia_r","@carlos_m","@lucia_f","@pedro_a","@ana_c","@diego_v"];
  useEffect(() => {
    if (!spinning) { if (finalName) setDisplay("@" + finalName); return; }
    let i = 0;
    const interval = setInterval(() => {
      setDisplay(names[i % names.length]);
      i++;
    }, 80);
    return () => clearInterval(interval);
  }, [spinning, finalName]);
  return (
    <div className="font-mono text-2xl md:text-3xl font-bold text-gold tracking-widest transition-all duration-300"
      style={{ color: "#FFD700", textShadow: spinning ? "0 0 20px #FFD700" : "none" }}>
      {display}
    </div>
  );
}

export default function Home() {
  const [raw, setRaw] = useState("");
  const [participants, setParticipants] = useState([]);
  const [duplicates, setDuplicates] = useState(0);
  const [winners, setWinners] = useState([]);
  const [spinning, setSpinning] = useState(false);
  const [currentDraw, setCurrentDraw] = useState(0);
  const [confetti, setConfetti] = useState(false);
  const [step, setStep] = useState("input"); // input | ready | drawing | results

  function handleParse() {
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    const rawCount = lines.length;
    const parsed = parseParticipants(raw);
    setParticipants(parsed);
    setDuplicates(rawCount - parsed.length);
    setWinners([]);
    setStep("ready");
  }

  async function handleDraw() {
    if (participants.length < 3) return alert("Se necesitan al menos 3 participantes.");
    setStep("drawing");
    setWinners([]);
    setCurrentDraw(0);
    const pool = weightedPool(participants);
    const chosen = [];
    const newWinners = [];

    for (let i = 0; i < 3; i++) {
      setCurrentDraw(i);
      setSpinning(true);
      await new Promise((r) => setTimeout(r, 2500));
      setSpinning(false);
      const available = pool.filter((u) => !chosen.includes(u));
      const winner = available[Math.floor(Math.random() * available.length)];
      chosen.push(winner);
      const p = participants.find((x) => x.username === winner);
      newWinners.push({ ...p, prize: PRIZES[i] });
      setWinners([...newWinners]);
      await new Promise((r) => setTimeout(r, 800));
    }
    setStep("results");
    setConfetti(true);
    setTimeout(() => setConfetti(false), 5000);
  }

  function reset() {
    setStep("input");
    setRaw("");
    setParticipants([]);
    setWinners([]);
    setDuplicates(0);
  }

  return (
    <div className="min-h-screen bg-black text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <Confetti active={confetti} />

      {/* Header */}
      <header className="border-b border-yellow-900/40 px-6 py-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight" style={{ color: "#FFD700" }}>
            ✦ SORTEO IG
          </h1>
          <p className="text-xs text-yellow-700 tracking-widest uppercase mt-0.5">Instagram Raffle Tool</p>
        </div>
        {step !== "input" && (
          <button onClick={reset}
            className="text-xs border border-yellow-900 text-yellow-600 hover:text-yellow-400 hover:border-yellow-600 px-4 py-2 rounded transition-all">
            Nueva Ronda
          </button>
        )}
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10 space-y-8">

        {/* INPUT */}
        {step === "input" && (
          <div className="space-y-5">
            <div>
              <label className="text-sm text-yellow-600 uppercase tracking-widest block mb-2">
                Pegá la lista de participantes
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Formato: <code className="text-yellow-700">@username comentario</code> — una línea por comentario. Más comentarios = más chances.
              </p>
              <textarea
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                rows={12}
                placeholder={"@maria_gomez me encanta este producto!\n@juan_perez quiero ganar\n@maria_gomez segundo comentario\n@sofia_ramirez hermoso sorteo"}
                className="w-full bg-zinc-950 border border-yellow-900/50 rounded-lg p-4 text-sm font-mono text-gray-300 placeholder-gray-700 focus:outline-none focus:border-yellow-600 resize-none transition-colors"
              />
            </div>
            <button onClick={handleParse} disabled={!raw.trim()}
              className="w-full py-4 rounded-xl font-bold text-black text-lg tracking-wide transition-all disabled:opacity-30"
              style={{ background: "linear-gradient(135deg, #FFD700, #B8860B)" }}>
              Cargar Participantes →
            </button>
          </div>
        )}

        {/* READY */}
        {(step === "ready" || step === "drawing" || step === "results") && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Participantes", value: participants.length },
                { label: "Entradas totales", value: participants.reduce((a, p) => a + Math.max(1, p.comments.length), 0) },
                { label: "Duplicados filtrados", value: duplicates },
              ].map((s) => (
                <div key={s.label} className="bg-zinc-950 border border-yellow-900/30 rounded-xl p-4 text-center">
                  <div className="text-2xl font-black" style={{ color: "#FFD700" }}>{s.value}</div>
                  <div className="text-xs text-gray-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Drawing Animation */}
            {step === "drawing" && (
              <div className="bg-zinc-950 border border-yellow-800/40 rounded-2xl p-8 text-center space-y-4"
                style={{ boxShadow: "0 0 40px #FFD70022" }}>
                <p className="text-xs text-yellow-700 uppercase tracking-widest">{PRIZES[currentDraw].label}</p>
                <SlotReel spinning={spinning} finalName={winners[currentDraw]?.username} />
                <p className="text-sm text-gray-600">Sorteando ganador {currentDraw + 1} de 3...</p>
              </div>
            )}

            {/* Winners */}
            {winners.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm text-yellow-700 uppercase tracking-widest">Ganadores</h2>
                {winners.map((w, i) => (
                  <div key={w.username}
                    className="bg-zinc-950 border rounded-xl p-5 flex items-start gap-4 transition-all"
                    style={{ borderColor: w.prize.color + "66", boxShadow: `0 0 20px ${w.prize.glow}` }}>
                    <div className="text-3xl font-black w-10 shrink-0" style={{ color: w.prize.color }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-lg" style={{ color: w.prize.color }}>@{w.username}</div>
                      {w.comments.length > 0 && (
                        <p className="text-xs text-gray-500 mt-1 truncate">"{w.comments[0]}"</p>
                      )}
                      <div className="mt-2 text-xs text-gray-400">{w.comments.length} comentario(s) → {Math.max(1, w.comments.length)} entrada(s)</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-gray-500">{w.prize.label}</div>
                      <div className="font-bold text-sm mt-1" style={{ color: w.prize.color }}>{w.prize.amount}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CTA */}
            {step === "ready" && (
              <button onClick={handleDraw}
                className="w-full py-4 rounded-xl font-bold text-black text-lg tracking-wide transition-all"
                style={{ background: "linear-gradient(135deg, #FFD700, #B8860B)" }}>
                🎰 Iniciar Sorteo
              </button>
            )}

            {step === "results" && (
              <div className="text-center pt-2">
                <p className="text-yellow-600 text-sm mb-4 animate-pulse">✦ ¡Felicitaciones a los ganadores! ✦</p>
                <button onClick={reset}
                  className="px-8 py-3 rounded-xl border border-yellow-700 text-yellow-500 hover:bg-yellow-900/20 transition-all text-sm font-medium">
                  Realizar nuevo sorteo
                </button>
              </div>
            )}

            {/* Participants list preview */}
            {step === "ready" && (
              <details className="group">
                <summary className="text-xs text-gray-600 cursor-pointer hover:text-gray-400 transition-colors list-none flex items-center gap-2">
                  <span>▶ Ver lista completa de participantes</span>
                </summary>
                <div className="mt-3 max-h-48 overflow-y-auto space-y-1 pr-1 custom-scroll">
                  {participants.sort((a, b) => b.comments.length - a.comments.length).map((p) => (
                    <div key={p.username} className="flex items-center justify-between text-xs py-1.5 border-b border-zinc-900">
                      <span className="text-gray-300">@{p.username}</span>
                      <span className="text-yellow-800">{Math.max(1, p.comments.length)} entrada{p.comments.length !== 1 ? "s" : ""}</span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </>
        )}
      </main>

      <footer className="text-center py-8 text-xs text-gray-800">
        Sorteo IG Tool — sin backend, 100% cliente
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;900&display=swap');
        * { box-sizing: border-box; }
        body { background: #000; }
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-track { background: #111; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #3a2e00; border-radius: 2px; }
      `}</style>
    </div>
  );
}
