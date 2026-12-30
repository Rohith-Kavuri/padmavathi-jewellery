import { useEffect, useState } from "react";
import festiveFile from "../content/festive.json";
import { WHATSAPP_URL } from "../data/site";
import { useLang } from "../i18n/LanguageContext";
import WhatsAppIcon from "./WhatsAppIcon";
import wordmarkGold from "../assets/padmavathi-wordmark-gold.webp";

// Festive mode (admin page: Homepage → Festive mode). When it's on — and
// until the "turn off after" date passes — the site gets:
//   • a marigold-and-mango-leaf thoranam hanging above the header
//   • a festive band under the hero with the festive message
//   • a wishes slide right after the first banner slide
// The "theme" picks the look of the band and the slide:
//   diwali    — glowing diyas, rangoli and fireworks
//   sankranti — Sankranti & New Year: kites, muggulu, a Pongal pot with
//               sugarcane, a rising sun and gold sparkles
// Everything is drawn in code, so it stays sharp and light.

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const until = festiveFile.until ? String(festiveFile.until).slice(0, 10) : "";
export const FESTIVE = {
  on: festiveFile.enabled === true && (!until || todayISO() <= until),
  theme: festiveFile.theme === "sankranti" ? "sankranti" : "diwali",
  thoranam: festiveFile.show_thoranam !== false,
  diyas: festiveFile.show_diyas !== false,
  title: { en: festiveFile.title_en || "", te: festiveFile.title_te || festiveFile.title_en || "" },
  text: { en: festiveFile.text_en || "", te: festiveFile.text_te || festiveFile.text_en || "" },
  wishes: festiveFile.show_wishes_slide !== false,
  wishTitle: { en: festiveFile.wish_title_en || "Happy Diwali", te: festiveFile.wish_title_te || festiveFile.wish_title_en || "దీపావళి శుభాకాంక్షలు" },
  wishText: { en: festiveFile.wish_text_en || "", te: festiveFile.wish_text_te || festiveFile.wish_text_en || "" },
  // optional second greeting under the first (e.g. "& Happy Sankranti")
  wishTitle2: { en: festiveFile.wish_title2_en || "", te: festiveFile.wish_title2_te || festiveFile.wish_title2_en || "" },
};

/* ---------------- thoranam ---------------- */

const UNIT = 112; // width of one swag + knot, in px

// Shared gradients for every marigold / leaf (one hidden SVG).
function ThoranamDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="vjMgOrange" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#ffd27a" />
          <stop offset="0.55" stopColor="#f28c0f" />
          <stop offset="1" stopColor="#b4500a" />
        </radialGradient>
        <radialGradient id="vjMgYellow" cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor="#fff3a0" />
          <stop offset="0.55" stopColor="#f5c518" />
          <stop offset="1" stopColor="#c98a06" />
        </radialGradient>
        <linearGradient id="vjLeaf" x1="0" x2="1">
          <stop offset="0" stopColor="#1f6b2a" />
          <stop offset="0.5" stopColor="#3c9a3c" />
          <stop offset="1" stopColor="#1a5a24" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// A marigold: a ball of ruffled petals.
function Marigold({ x, y, r, yellow }) {
  const petals = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * 36 * Math.PI) / 180;
    petals.push(<circle key={i} cx={x + Math.cos(a) * r * 0.58} cy={y + Math.sin(a) * r * 0.58} r={r * 0.34} fill="rgba(255,255,255,0.17)" />);
  }
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={`url(#${yellow ? "vjMgYellow" : "vjMgOrange"})`} />
      {petals}
      <circle cx={x} cy={y} r={r * 0.24} fill="rgba(120,50,0,0.35)" />
    </g>
  );
}

function Leaf({ angle, len }) {
  return (
    <g transform={`rotate(${angle})`}>
      <path
        d={`M0 0 C9 ${len * 0.3} 8 ${len * 0.75} 0 ${len} C-8 ${len * 0.75} -9 ${len * 0.3} 0 0Z`}
        fill="url(#vjLeaf)"
        stroke="#164d1f"
        strokeWidth="0.8"
      />
      <path d={`M0 2 L0 ${len - 4}`} stroke="#9fd18a" strokeWidth="0.8" opacity="0.7" />
    </g>
  );
}

// One swag of small marigolds, then a knot with mango leaves and a hanging strand.
function Unit({ index }) {
  const swag = [];
  for (let t = 0.1; t < 0.93; t += 0.088) {
    swag.push(<Marigold key={t} x={t * UNIT} y={6 + Math.sin(t * Math.PI) * 15} r={5.2} yellow={Math.round(t * 12) % 2 === 1} />);
  }
  return (
    <svg width={UNIT} height="64" viewBox={`0 0 ${UNIT} 64`} style={{ overflow: "visible", flex: "0 0 auto" }} aria-hidden="true">
      {swag}
      <g className="vj-strand" style={{ animationDelay: `${-(index % 5) * 0.7}s` }}>
        <Leaf angle={-26} len={30} />
        <Leaf angle={26} len={30} />
        <Leaf angle={0} len={36} />
        <Marigold x={0} y={14} r={6.6} />
        <Marigold x={0} y={27} r={6.4} yellow />
        <Marigold x={0} y={40} r={6.2} />
        <path d="M-2.6 48 L0 57 L2.6 48Z" fill="#c9962c" />
      </g>
    </svg>
  );
}

export function FestiveThoranam() {
  const [count, setCount] = useState(() => (typeof window === "undefined" ? 12 : Math.ceil(window.innerWidth / UNIT) + 1));
  useEffect(() => {
    const on = () => setCount(Math.ceil(window.innerWidth / UNIT) + 1);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  if (!FESTIVE.on || !FESTIVE.thoranam) return null;
  return (
    <div
      className="vj-thoranam relative overflow-hidden pointer-events-none"
      style={{ height: 60, background: "var(--cream)", borderBottom: "0" }}
      aria-hidden="true"
    >
      <ThoranamDefs />
      {/* the rope */}
      <div className="absolute inset-x-0 top-[5px] h-[2px]" style={{ background: "#b8862b" }} />
      <div className="flex" style={{ marginLeft: -UNIT / 2 }}>
        {Array.from({ length: count }, (_, i) => (
          <Unit key={i} index={i} />
        ))}
      </div>
    </div>
  );
}

/* ---------------- diya band ---------------- */

export function Diya({ delay = 0, size = 46 }) {
  return (
    <svg width={size} height={size * 0.95} viewBox="0 0 60 57" className="flex-shrink-0" aria-hidden="true" style={{ overflow: "visible" }}>
      <ellipse className="vj-diya-glow" cx="30" cy="30" rx="34" ry="26" fill="url(#vjDiyaGlow)" style={{ animationDelay: `${delay}s` }} />
      <path d="M4 38 Q30 62 56 38 Q60 34 54 34 L6 34 Q0 34 4 38Z" fill="url(#vjClay)" stroke="#f2c45a" strokeWidth="1" />
      <path d="M8 37 Q30 43 52 37" stroke="#f2c45a" strokeWidth="1.2" fill="none" />
      <g className="vj-flame" style={{ animationDelay: `${delay}s` }}>
        <path d="M30 6 C39 18 36 30 30 34 C24 30 21 18 30 6Z" fill="url(#vjFlame)" />
        <path d="M30 18 C33 24 32 30 30 32 C28 30 27 24 30 18Z" fill="#fffbe6" opacity="0.85" />
      </g>
    </svg>
  );
}

// Diya colours, defined once in an always-visible SVG (a gradient inside a
// hidden element can't be used by the others).
export function DiyaDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="vjFlame" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#fff8d0" />
          <stop offset="0.45" stopColor="#ffc23a" />
          <stop offset="1" stopColor="#ff7a00" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vjClay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8a13c" />
          <stop offset="1" stopColor="#8a3f10" />
        </linearGradient>
        <radialGradient id="vjDiyaGlow">
          <stop offset="0" stopColor="rgba(255,190,80,0.55)" />
          <stop offset="1" stopColor="rgba(255,190,80,0)" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function FestiveBand() {
  const { t, tx } = useLang();
  if (!FESTIVE.on) return null;
  const kites = FESTIVE.theme === "sankranti";
  const row = (side) => (
    <div className={`hidden sm:flex items-end gap-3 md:gap-5 ${side === "r" ? "flex-row-reverse" : ""}`}>
      {[0, 0.4, 0.8].map((d, i) =>
        kites ? (
          <span key={i} className="vj-kite-sway inline-block" style={{ "--kd": `${5 + i}s`, "--kr0": `${side === "r" ? 8 : -8}deg`, "--kr1": `${side === "r" ? -4 : 4}deg`, marginBottom: i * 6 }}>
            <Kite size={i === 0 ? 44 : 36 - i * 3} colors={KITE_COLORS[(i + (side === "r" ? 2 : 0)) % KITE_COLORS.length]} string={false} />
          </span>
        ) : (
          <Diya key={i} delay={d + (side === "r" ? 0.2 : 0)} size={i === 0 ? 50 : 42 - i * 4} />
        )
      )}
    </div>
  );
  return (
    <section
      id="festive-band"
      className="relative overflow-hidden px-4 md:px-8 py-5 md:py-6"
      style={{
        background: kites
          ? "linear-gradient(90deg, #2c0610 0%, #7a1530 20%, #d0661c 50%, #7a1530 80%, #2c0610 100%)"
          : "linear-gradient(90deg, #2c0610 0%, #6a1428 22%, #b4410c 50%, #6a1428 78%, #2c0610 100%)",
        borderTop: "1px solid rgba(242,196,90,0.6)",
        borderBottom: "1px solid rgba(242,196,90,0.6)",
      }}
    >
      <DiyaDefs />
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 md:gap-8">
        {FESTIVE.diyas && row("l")}
        <div className="flex-1 text-center min-w-0">
          {FESTIVE.diyas && (
            <div className="flex sm:hidden justify-center gap-4 mb-2">
              {kites
                ? [0, 1, 2].map((i) => (
                    <span key={i} className="vj-kite-sway inline-block" style={{ "--kd": `${5 + i}s`, "--kr0": `${(i - 1) * 8}deg`, "--kr1": `${(1 - i) * 4}deg` }}>
                      <Kite size={28} colors={KITE_COLORS[i]} string={false} />
                    </span>
                  ))
                : [0, 0.3, 0.6].map((d) => <Diya key={d} size={34} delay={d} />)}
            </div>
          )}
          <div className="vj-gold-text text-base md:text-2xl font-bold" style={{ letterSpacing: "0.08em" }}>
            {tx(FESTIVE.title)}
          </div>
          {tx(FESTIVE.text) && (
            <div className="vj-display italic text-sm md:text-lg mt-1" style={{ color: "#fff1d6" }}>
              {tx(FESTIVE.text)}
            </div>
          )}
          {WHATSAPP_URL && (
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="vj-focus vj-shimmer inline-flex items-center gap-2 mt-3 rounded-full px-5 py-2 text-xs md:text-sm font-semibold"
              style={{ background: "linear-gradient(90deg, #f2c45a, #fff3c4 45%, #e3aa2c 60%, #f2c45a)", color: "#24050d" }}
            >
              <WhatsAppIcon size={16} /> {t("festive.cta")}
            </a>
          )}
        </div>
        {FESTIVE.diyas && row("r")}
      </div>
    </section>
  );
}

/* ---------------- festive wishes hero slide ---------------- */

// A rangoli mandala: marigold and lotus-pink petals, green leaves and gold
// dots, appearing ring by ring and turning slowly.
function Rangoli({ className = "", style }) {
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (i * 360) / n));
  const drop = (r0, r1, w) => `M0 ${-r0} C${w} ${-r0 - (r1 - r0) * 0.35} ${w * 0.7} ${-r1 + 6} 0 ${-r1} C${-w * 0.7} ${-r1 + 6} ${-w} ${-r0 - (r1 - r0) * 0.35} 0 ${-r0}Z`;
  return (
    <svg viewBox="-200 -200 400 400" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id="vjRgPink" cx="50%" cy="80%" r="80%">
          <stop offset="0" stopColor="#ffd3e2" />
          <stop offset="0.5" stopColor="#f0508a" />
          <stop offset="1" stopColor="#b0154f" />
        </radialGradient>
        <radialGradient id="vjRgOrange" cx="50%" cy="80%" r="80%">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.55" stopColor="#f28c0f" />
          <stop offset="1" stopColor="#b4500a" />
        </radialGradient>
        <radialGradient id="vjRgCentre">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset="0.6" stopColor="#f5c518" />
          <stop offset="1" stopColor="#c98a06" />
        </radialGradient>
      </defs>
      <g className="vj-rg vj-rg-4">
        {ring(16, (i, a) => (
          <path key={i} d={drop(150, 192, 15)} transform={`rotate(${a})`} fill={i % 2 ? "url(#vjRgPink)" : "url(#vjRgOrange)"} stroke="#fff3c4" strokeOpacity="0.5" strokeWidth="1" />
        ))}
      </g>
      <g className="vj-rg vj-rg-3">
        <circle r="140" fill="none" stroke="#f2c45a" strokeWidth="2" />
        {ring(32, (i, a) => (
          <circle key={i} cx="0" cy="-130" r={i % 2 ? 3 : 4.5} transform={`rotate(${a})`} fill={i % 2 ? "#fff3c4" : "#f2c45a"} />
        ))}
        {ring(8, (i, a) => (
          <path key={i} d={drop(72, 122, 12)} transform={`rotate(${a + 22.5})`} fill="#2e7d32" stroke="#a5d6a7" strokeOpacity="0.5" strokeWidth="1" />
        ))}
      </g>
      <g className="vj-rg vj-rg-2">
        {ring(8, (i, a) => (
          <path key={i} d={drop(50, 118, 30)} transform={`rotate(${a})`} fill="url(#vjRgPink)" stroke="#fff3c4" strokeOpacity="0.55" strokeWidth="1.2" />
        ))}
        <circle r="58" fill="#4a0b18" stroke="#f2c45a" strokeWidth="2.5" />
      </g>
      <g className="vj-rg vj-rg-1">
        {ring(12, (i, a) => (
          <path key={i} d={drop(16, 54, 9)} transform={`rotate(${a})`} fill="url(#vjRgOrange)" />
        ))}
        <circle r="17" fill="url(#vjRgCentre)" stroke="#fff3c4" strokeWidth="1.5" />
        <circle r="6" fill="#d81b60" />
      </g>
    </svg>
  );
}

// A burst of gold sparks (fireworks), repeating.
function Burst({ style, delay = 0, hue = "#ffd98a", className = "" }) {
  return (
    <svg viewBox="-60 -60 120 120" className={`vj-burst absolute pointer-events-none ${className}`} style={{ ...style, "--bd": `${delay}s` }} aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i * 20 * Math.PI) / 180;
        return (
          <g key={i}>
            <line x1={Math.cos(a) * 14} y1={Math.sin(a) * 14} x2={Math.cos(a) * 48} y2={Math.sin(a) * 48} stroke={hue} strokeWidth="2" strokeLinecap="round" />
            <circle cx={Math.cos(a) * 54} cy={Math.sin(a) * 54} r="2.2" fill="#fff3c4" />
          </g>
        );
      })}
    </svg>
  );
}

const WISH_BOKEH = [[18, 30, 0.12], [30, 70, 0.08], [70, 26, 0.1], [84, 68, 0.13], [50, 12, 0.07], [60, 84, 0.09]];

export function DiwaliSlide() {
  const { lang, tx } = useLang();
  const other = lang === "te" ? FESTIVE.wishTitle.en : FESTIVE.wishTitle.te;
  const diyas = 9;
  return (
    <div
      className="vj-diwali absolute inset-0 overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 42%, #6a1428 0%, #3a0812 52%, #16020a 100%)" }}
    >
      <DiyaDefs />
      {WISH_BOKEH.map(([x, y, s], i) => (
        <span
          key={i}
          className="vj-bokeh absolute rounded-full pointer-events-none"
          style={{
            left: `${x}%`, top: `${y}%`, width: `calc(var(--hero-h) * ${s})`, aspectRatio: "1",
            transform: "translate(-50%, -50%)",
            background: "radial-gradient(circle, rgba(255,200,110,0.22) 0%, rgba(242,160,60,0.07) 55%, rgba(242,160,60,0) 72%)",
            "--d": `${10 + i * 1.5}s`, "--dx": `${i % 2 ? 16 : -12}px`, "--dy": `${i % 3 ? -18 : 14}px`,
          }}
          aria-hidden="true"
        />
      ))}

      {/* rangoli mandalas peeking in from both sides */}
      <Rangoli
        className="vj-rangoli vj-rangoli-l absolute left-0 pointer-events-none"
        style={{ "--rx": "-50%" }}
      />
      <Rangoli
        className="vj-rangoli vj-rangoli-r absolute right-0 pointer-events-none"
        style={{ "--rx": "50%" }}
      />

      {/* fireworks */}
      {/* fireworks, kept in the open sky above and beside the greeting */}
      <Burst style={{ left: "24%", top: "2%", width: "calc(var(--hero-h) * 0.2)" }} delay={1.6} />
      <Burst style={{ left: "66%", top: "1%", width: "calc(var(--hero-h) * 0.24)" }} delay={2.6} hue="#ffb3c8" />
      <Burst className="hidden md:block" style={{ left: "77%", top: "52%", width: "calc(var(--hero-h) * 0.13)" }} delay={3.7} />
      <Burst className="hidden md:block" style={{ left: "16%", top: "56%", width: "calc(var(--hero-h) * 0.12)" }} delay={4.6} hue="#fff3c4" />

      {/* the wish */}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-8" style={{ paddingBottom: "calc(var(--hero-h) * 0.16)" }}>
        <div
          className="absolute left-1/2 top-[42%] rounded-full pointer-events-none"
          style={{ width: "calc(var(--hero-h) * 1.2)", aspectRatio: "1.8", transform: "translate(-50%, -50%)", background: "radial-gradient(ellipse, rgba(22,2,10,0.6) 0%, rgba(22,2,10,0) 65%)" }}
          aria-hidden="true"
        />
        {other && (
          <div
            className="vj-wish-eyebrow relative"
            style={{ fontSize: "clamp(12px, calc(var(--hero-h) * 0.04), 26px)", color: "var(--gold-300)", fontFamily: "'Noto Serif Telugu', Cinzel, serif", letterSpacing: lang === "te" ? "0.3em" : "0.04em" }}
          >
            ✦ {other} ✦
          </div>
        )}
        <h2
          className="vj-wish-title relative vj-gold-text"
          style={{ fontSize: "clamp(34px, min(calc(var(--hero-h) * 0.15), 14vw), 104px)", lineHeight: 1.15, fontWeight: 700, letterSpacing: "0.06em", marginTop: "calc(var(--hero-h) * 0.02)" }}
        >
          {tx(FESTIVE.wishTitle)}
        </h2>
        <span
          className="vj-wish-rule relative block"
          style={{ width: "min(70%, calc(var(--hero-h) * 0.6))", height: 1.5, margin: "calc(var(--hero-h) * 0.03) 0", background: "linear-gradient(90deg, rgba(242,196,90,0), #f2c45a 20%, #fff3c4 50%, #f2c45a 80%, rgba(242,196,90,0))" }}
          aria-hidden="true"
        />
        {tx(FESTIVE.wishText) && (
          <p
            className="vj-wish-text relative vj-display italic max-w-2xl"
            style={{ fontSize: "clamp(15px, calc(var(--hero-h) * 0.042), 28px)", color: "#fff1d6", lineHeight: 1.4 }}
          >
            {tx(FESTIVE.wishText)}
          </p>
        )}
        <div className="vj-wish-sign relative flex items-center gap-3" style={{ marginTop: "calc(var(--hero-h) * 0.035)" }}>
          <span className="h-px w-8" style={{ background: "var(--gold-500)" }} />
          <img src={wordmarkGold} alt="Padmavathi Jewellers" style={{ height: "clamp(26px, calc(var(--hero-h) * 0.075), 48px)", width: "auto" }} />
          <span className="h-px w-8" style={{ background: "var(--gold-500)" }} />
        </div>
      </div>

      {/* diyas lighting up one by one */}
      <div className="absolute inset-x-0 flex justify-center items-end" style={{ bottom: "calc(var(--hero-h) * 0.05)", gap: "calc(var(--hero-h) * 0.035)" }}>
        {Array.from({ length: diyas }, (_, i) => (
          <span
            key={i}
            className={`vj-ignite ${i === 0 || i === diyas - 1 ? "hidden md:inline-block" : i === 1 || i === diyas - 2 ? "hidden sm:inline-block" : "inline-block"}`}
            style={{ "--ig": `${0.5 + Math.abs(i - (diyas - 1) / 2) * 0.22}s` }}
          >
            <Diya size={Math.round(52 - Math.abs(i - (diyas - 1) / 2) * 3)} delay={i * 0.23} />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Sankranti & New Year ---------------- */

// pairs of kite colours (two halves of each kite)
export const KITE_COLORS = [
  ["#e91e63", "#ffc107"],
  ["#7b1fa2", "#ff7043"],
  ["#00897b", "#fdd835"],
  ["#d32f2f", "#1e88e5"],
  ["#f57c00", "#43a047"],
];

// A paper kite (gaalipatam): two coloured halves, bamboo sticks, a small
// tassel and, optionally, its string trailing away.
export function Kite({ size = 60, colors = KITE_COLORS[0], string = true, stringTo = [40, 260] }) {
  const [a, b] = colors;
  return (
    <svg viewBox="-50 -60 100 150" aria-hidden="true" style={{ width: size, height: typeof size === "number" ? size * 1.5 : "auto", overflow: "visible", display: "block" }}>
      {string && <path d={`M0 54 C${stringTo[0] * 0.2} ${54 + stringTo[1] * 0.4} ${stringTo[0] * 0.9} ${54 + stringTo[1] * 0.55} ${stringTo[0]} ${54 + stringTo[1]}`} fill="none" stroke="#fff6e8" strokeOpacity="0.55" strokeWidth="1.1" />}
      <path d="M0 -55 L40 -6 L0 -6Z" fill={a} />
      <path d="M0 -55 L-40 -6 L0 -6Z" fill={b} />
      <path d="M-40 -6 L0 54 L0 -6Z" fill={a} />
      <path d="M40 -6 L0 54 L0 -6Z" fill={b} />
      <path d="M0 -55 L40 -6 L0 54 L-40 -6Z" fill="none" stroke="#f2c45a" strokeWidth="2" strokeLinejoin="round" />
      <path d="M0 -55 L0 54" stroke="#7a4a12" strokeWidth="1.6" />
      <path d="M-40 -6 Q0 -26 40 -6" fill="none" stroke="#7a4a12" strokeWidth="1.6" />
      <circle cx="0" cy="-10" r="6" fill="#fff3c4" opacity="0.85" />
      {/* tassel */}
      <path d="M0 54 L-9 70 L9 70Z" fill={a} stroke="#f2c45a" strokeWidth="1" />
      <path d="M-4 70 L-6 82 M0 70 L0 84 M4 70 L6 82" stroke={b} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// A Sankranti muggu: white rice-flour lines around a grid of dots, coloured
// petals, and a gobbemma (with a marigold on top) in the middle.
function Muggu({ className = "", style }) {
  const ring = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, (i * 360) / n));
  const petal = (r0, r1, w) => `M0 ${-r0} C${w} ${-r0 - (r1 - r0) * 0.3} ${w * 0.8} ${-r1 + 8} 0 ${-r1} C${-w * 0.8} ${-r1 + 8} ${-w} ${-r0 - (r1 - r0) * 0.3} 0 ${-r0}Z`;
  const dots = [];
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.abs(i) + Math.abs(j) <= 3) dots.push([i * 26, j * 26]);
  const W = "#fff6e8";
  return (
    <svg viewBox="-160 -160 320 320" className={className} style={style} aria-hidden="true">
      <g className="vj-rg vj-rg-4">
        {ring(16, (i, a) => (
          <path key={i} d={petal(118, 156, 16)} transform={`rotate(${a})`} fill={["#e91e63", "#ff9800", "#43a047", "#7b1fa2"][i % 4]} stroke={W} strokeWidth="2.4" />
        ))}
        {ring(16, (i, a) => (
          <circle key={i} cx="0" cy="-163" r="3.4" transform={`rotate(${a + 11.25})`} fill={W} />
        ))}
      </g>
      <g className="vj-rg vj-rg-3">
        <circle r="112" fill="none" stroke={W} strokeWidth="2.4" />
        {ring(8, (i, a) => (
          <path key={i} d="M0 -112 C26 -96 26 -74 0 -60 C-26 -74 -26 -96 0 -112Z" transform={`rotate(${a + 22.5})`} fill="none" stroke={W} strokeWidth="2.2" />
        ))}
      </g>
      <g className="vj-rg vj-rg-2">
        {/* the dot grid and the loops drawn round it */}
        <g transform="rotate(45)">
          <rect x="-86" y="-86" width="172" height="172" rx="12" fill="none" stroke={W} strokeWidth="2.2" />
          {dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3.2" fill={W} />
          ))}
          {[-1, 1].map((sx) => [-1, 1].map((sy) => (
            <path key={`${sx}${sy}`} d={`M${sx * 13} ${sy * 13} C${sx * 13} ${sy * 60} ${sx * 60} ${sy * 13} ${sx * 13} ${sy * 13}`} fill="none" stroke={W} strokeWidth="2.2" />
          )))}
        </g>
      </g>
      <g className="vj-rg vj-rg-1">
        {ring(8, (i, a) => (
          <path key={i} d={petal(10, 44, 11)} transform={`rotate(${a})`} fill={i % 2 ? "#ffc107" : "#ff7043"} stroke={W} strokeWidth="1.6" />
        ))}
        {/* gobbemma with a marigold */}
        <ellipse cx="0" cy="4" rx="15" ry="12" fill="#6b8f2a" stroke={W} strokeWidth="1.6" />
        <circle cx="0" cy="-5" r="7" fill="#f5a623" />
        <circle cx="0" cy="-5" r="3" fill="#c0560a" />
      </g>
    </svg>
  );
}

// A stalk of sugarcane with its leaves.
function Sugarcane({ x, angle }) {
  const knots = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g transform={`translate(${x} 60) rotate(${angle})`}>
      <rect x="-8" y="-176" width="16" height="178" rx="6" fill="url(#vjCane)" />
      {knots.map((k) => (
        <rect key={k} x="-9" y={-156 + k * 24} width="18" height="4" rx="2" fill="#2e0c24" opacity="0.8" />
      ))}
      <path d="M-2 -172 C-40 -196 -62 -190 -88 -216 C-54 -210 -28 -202 -2 -180Z" fill="#2e7d32" />
      <path d="M2 -172 C34 -206 58 -206 80 -232 C56 -204 34 -192 4 -178Z" fill="#43a047" />
      <path d="M0 -176 C-10 -216 2 -238 -6 -266 C12 -238 10 -206 4 -178Z" fill="#388e3c" />
      <path d="M0 -176 C-24 -206 -30 -230 -50 -250 C-26 -236 -12 -212 2 -180Z" fill="#66bb6a" />
    </g>
  );
}

// A decorated Pongal pot overflowing with pongali, turmeric leaves tied at
// its neck, sugarcane on both sides and a little steam rising.
function PongalPot({ style, className = "" }) {
  return (
    <svg viewBox="-130 -260 260 340" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id="vjCane" x1="0" x2="1">
          <stop offset="0" stopColor="#4a1a3c" />
          <stop offset="0.45" stopColor="#8e3b6e" />
          <stop offset="1" stopColor="#3a1030" />
        </linearGradient>
        <radialGradient id="vjPot" cx="38%" cy="35%" r="75%">
          <stop offset="0" stopColor="#e8803c" />
          <stop offset="0.55" stopColor="#b4481a" />
          <stop offset="1" stopColor="#6e260c" />
        </radialGradient>
        <linearGradient id="vjBrass" x1="0" x2="1">
          <stop offset="0" stopColor="#b8862b" />
          <stop offset="0.5" stopColor="#fff3c4" />
          <stop offset="1" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      <Sugarcane x={-62} angle={-16} />
      <Sugarcane x={62} angle={16} />
      {/* steam */}
      <g fill="none" stroke="#fff6e8" strokeWidth="3" strokeLinecap="round" opacity="0.55">
        <path className="vj-steam" d="M-16 -150 C-26 -170 -6 -182 -16 -204" />
        <path className="vj-steam" style={{ animationDelay: "1.1s" }} d="M14 -152 C4 -174 24 -186 14 -210" />
      </g>
      {/* pot */}
      <path d="M-40 -96 L40 -96 L36 -78 C86 -64 100 -10 82 26 C66 58 30 70 0 70 C-30 70 -66 58 -82 26 C-100 -10 -86 -64 -36 -78Z" fill="url(#vjPot)" stroke="#5a1e08" strokeWidth="2" />
      <ellipse cx="0" cy="-96" rx="42" ry="9" fill="#7a2e10" stroke="url(#vjBrass)" strokeWidth="3" />
      {/* white kolam band with red kumkum dots */}
      <path d="M-84 -8 Q-60 -20 -42 -8 Q-21 6 0 -8 Q21 -22 42 -8 Q60 6 84 -8" fill="none" stroke="#fff6e8" strokeWidth="3" />
      <path d="M-82 10 Q-60 -2 -42 10 Q-21 24 0 10 Q21 -4 42 10 Q60 24 82 10" fill="none" stroke="#fff6e8" strokeWidth="3" />
      {[-63, -21, 21, 63].map((x) => (
        <circle key={x} cx={x} cy="1" r="4.2" fill="#d50000" />
      ))}
      <path d="M-56 -46 Q0 -60 56 -46" fill="none" stroke="#f5c518" strokeWidth="3" />
      {/* turmeric leaves tied at the neck */}
      <path d="M-30 -84 C-62 -96 -76 -76 -96 -86 C-78 -66 -56 -70 -30 -80Z" fill="#2e7d32" stroke="#1b5e20" strokeWidth="1" />
      <path d="M30 -84 C62 -96 76 -76 96 -86 C78 -66 56 -70 30 -80Z" fill="#388e3c" stroke="#1b5e20" strokeWidth="1" />
      <path d="M-38 -82 Q0 -74 38 -82" fill="none" stroke="#f5c518" strokeWidth="3.4" />
      {/* pongali boiling over */}
      <path d="M-44 -100 C-50 -118 -30 -132 -14 -124 C-6 -142 22 -142 28 -124 C44 -132 58 -112 44 -98 C52 -88 46 -70 40 -78 C36 -90 -34 -90 -38 -76 C-48 -70 -54 -90 -44 -100Z" fill="#fff8ea" stroke="#e9d9b8" strokeWidth="1.4" />
      <circle cx="-8" cy="-118" r="3" fill="#e9c46a" />
      <circle cx="12" cy="-112" r="2.6" fill="#e9c46a" />
    </svg>
  );
}

const SKY_KITES = [
  // left %, top %, size (× hero height), colours, string end, sway, where
  // laptops: five kites in the open sky beside the greeting
  [10, 10, 0.17, 0, [70, 300], [-14, -4], "hidden lg:block"],
  [86, 8, 0.15, 1, [-80, 320], [12, 3], "hidden lg:block"],
  [94, 46, 0.11, 2, [-60, 240], [8, -2], "hidden lg:block"],
  [5, 52, 0.1, 3, [50, 220], [-6, 6], "hidden lg:block"],
  [74, 26, 0.09, 4, [-40, 260], [6, -6], "hidden lg:block"],
  // phones and tablets: two small kites tucked into the top corners
  [7, -1.5, 0.085, 0, [30, 160], [-10, -2], "lg:hidden"],
  [93, -1.5, 0.085, 1, [-30, 170], [10, 2], "lg:hidden"],
];

// The Sankranti & New Year wishes slide: a sunrise sky with kites, gold New
// Year sparkles, muggulu in the corners and the Pongal pot at the bottom.
export function SankrantiSlide() {
  const { lang, tx } = useLang();
  const other = lang === "te" ? FESTIVE.wishTitle.en : FESTIVE.wishTitle.te;
  return (
    <div
      className="vj-sankranti absolute inset-0 overflow-hidden"
      style={{ background: "radial-gradient(ellipse 120% 95% at 50% 100%, #f9b13a 0%, #e0721f 18%, #a8312a 40%, #5c0f20 64%, #2a050f 86%, #16020a 100%)" }}
    >
      {/* the rising sun and its rays */}
      <div className="vj-sunrise absolute left-1/2 pointer-events-none" style={{ bottom: "calc(var(--hero-h) * -0.5)", width: "calc(var(--hero-h) * 1.05)", aspectRatio: "1", transform: "translateX(-50%)" }} aria-hidden="true">
        <svg viewBox="-100 -100 200 200" className="absolute inset-0 w-full h-full">
          <defs>
            <radialGradient id="vjSun">
              <stop offset="0" stopColor="#fff1b8" />
              <stop offset="0.45" stopColor="#ffc94a" />
              <stop offset="0.8" stopColor="#f59b23" stopOpacity="0.45" />
              <stop offset="1" stopColor="#f59b23" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="vj-sun-rays" opacity="0.2">
            {Array.from({ length: 24 }, (_, i) => (
              <path key={i} d="M-2.2 -48 L0 -84 L2.2 -48Z" transform={`rotate(${i * 15})`} fill="#ffe6a0" />
            ))}
          </g>
          <circle r="50" fill="url(#vjSun)" />
        </svg>
      </div>

      {/* muggulu peeking in from the bottom corners */}
      <Muggu className="vj-rangoli vj-muggu-l absolute left-0 pointer-events-none" style={{ "--rx": "-50%" }} />
      <Muggu className="vj-rangoli vj-muggu-r absolute right-0 pointer-events-none" style={{ "--rx": "50%" }} />

      {/* kites in the sky */}
      {SKY_KITES.map(([x, y, s, c, to, [r0, r1], where], i) => (
        <div
          key={i}
          className={`vj-kite-in absolute pointer-events-none ${where}`}
          style={{ left: `${x}%`, top: `${y}%`, "--ki": `${0.3 + i * 0.35}s` }}
          aria-hidden="true"
        >
          <div className="vj-kite-sway" style={{ "--kd": `${5.5 + i * 0.9}s`, "--kr0": `${r0}deg`, "--kr1": `${r1}deg`, transform: "translateX(-50%)" }}>
            <Kite size={`calc(var(--hero-h) * ${s})`} colors={KITE_COLORS[c]} stringTo={to} />
          </div>
        </div>
      ))}

      {/* gold New Year sparkles */}
      <Burst className="hidden lg:block" style={{ left: "26%", top: "2%", width: "calc(var(--hero-h) * 0.16)" }} delay={1.8} />
      <Burst className="hidden lg:block" style={{ left: "64%", top: "1%", width: "calc(var(--hero-h) * 0.13)" }} delay={3} hue="#fff3c4" />

      {/* the wish */}
      <div className="relative h-full flex flex-col items-center justify-center text-center px-6 md:px-8" style={{ paddingBottom: "calc(var(--hero-h) * 0.27)" }}>
        <div
          className="absolute left-1/2 top-[40%] rounded-full pointer-events-none"
          style={{ width: "min(150%, calc(var(--hero-h) * 1.45))", aspectRatio: "1.7", transform: "translate(-50%, -50%)", background: "radial-gradient(ellipse, rgba(22,2,10,0.62) 0%, rgba(22,2,10,0.35) 42%, rgba(22,2,10,0) 68%)" }}
          aria-hidden="true"
        />
        {other && (
          <div
            className="vj-wish-eyebrow relative"
            style={{ fontSize: "clamp(12px, calc(var(--hero-h) * 0.036), 24px)", color: "var(--gold-300)", fontFamily: "'Noto Serif Telugu', Cinzel, serif", letterSpacing: lang === "te" ? "0.25em" : "0.04em" }}
          >
            ✦ {other} ✦
          </div>
        )}
        <h2
          className="vj-wish-title relative vj-gold-text"
          style={{ fontSize: "clamp(30px, min(calc(var(--hero-h) * 0.12), 10.5vw), 88px)", lineHeight: 1.12, fontWeight: 700, letterSpacing: "0.05em", marginTop: "calc(var(--hero-h) * 0.015)" }}
        >
          {tx(FESTIVE.wishTitle)}
        </h2>
        {tx(FESTIVE.wishTitle2) && (
          <div
            className="vj-wish-title2 relative vj-display italic"
            style={{ fontSize: "clamp(24px, min(calc(var(--hero-h) * 0.085), 8vw), 60px)", lineHeight: 1.1, fontWeight: 600, color: "#ffe9b0", textShadow: "0 2px 12px rgba(22,2,10,0.6)", marginTop: "calc(var(--hero-h) * 0.01)" }}
          >
            {tx(FESTIVE.wishTitle2)}
          </div>
        )}
        <span
          className="vj-wish-rule relative block"
          style={{ width: "min(70%, calc(var(--hero-h) * 0.6))", height: 1.5, margin: "calc(var(--hero-h) * 0.025) 0", background: "linear-gradient(90deg, rgba(242,196,90,0), #f2c45a 20%, #fff3c4 50%, #f2c45a 80%, rgba(242,196,90,0))" }}
          aria-hidden="true"
        />
        {tx(FESTIVE.wishText) && (
          <p
            className="vj-wish-text relative vj-display italic max-w-2xl"
            style={{ fontSize: "clamp(14px, calc(var(--hero-h) * 0.036), 24px)", color: "#fff1d6", lineHeight: 1.4, textShadow: "0 1px 8px rgba(22,2,10,0.6)" }}
          >
            {tx(FESTIVE.wishText)}
          </p>
        )}
        <div className="vj-wish-sign relative flex items-center gap-3" style={{ marginTop: "calc(var(--hero-h) * 0.03)" }}>
          <span className="h-px w-8" style={{ background: "var(--gold-500)" }} />
          <img src={wordmarkGold} alt="Padmavathi Jewellers" style={{ height: "clamp(24px, calc(var(--hero-h) * 0.065), 44px)", width: "auto" }} />
          <span className="h-px w-8" style={{ background: "var(--gold-500)" }} />
        </div>
      </div>

      {/* the Pongal pot */}
      <PongalPot className="vj-pot absolute left-1/2 pointer-events-none" style={{ bottom: "calc(var(--hero-h) * -0.02)", height: "calc(var(--hero-h) * 0.34)", width: "auto", transform: "translateX(-50%)", filter: "drop-shadow(0 10px 18px rgba(40,6,10,0.45))" }} />
    </div>
  );
}

// The wishes slide for the chosen theme.
export function WishesSlide() {
  return FESTIVE.theme === "sankranti" ? <SankrantiSlide /> : <DiwaliSlide />;
}
