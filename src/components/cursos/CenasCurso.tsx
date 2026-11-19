/** Cenas ilustradas (SVG 400x160, desenho à direita) de cada curso novo. */

const INF = "indefinite";

function Flutua({ children, dur = 3, dy = 4, delay = 0 }: { children: React.ReactNode; dur?: number; dy?: number; delay?: number }) {
  return (
    <g>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`0 0;0 -${dy};0 0`}
        dur={`${dur}s`}
        begin={`${delay}s`}
        repeatCount={INF}
      />
      {children}
    </g>
  );
}

/** Farmácia: cruz verde acesa, prateleira de frascos, cápsula e comprimidos. */
export function CenaFarmacia() {
  return (
    <>
      <defs>
        <radialGradient id="farm-luz" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#34d399" stopOpacity="0.6" />
          <stop offset="1" stopColor="#34d399" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="farm-vidro" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#a7f3d0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#059669" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* cruz de farmácia */}
      <circle cx="322" cy="52" r="44" fill="url(#farm-luz)">
        <animate attributeName="r" values="38;48;38" dur="3s" repeatCount={INF} />
      </circle>
      <path d="M312 26h20v16h16v20h-16v16h-20V62h-16V42h16z" fill="#10b981" stroke="#d1fae5" strokeWidth="2">
        <animate attributeName="opacity" values="0.85;1;0.85" dur="3s" repeatCount={INF} />
      </path>
      {/* prateleira */}
      <rect x="226" y="122" width="170" height="6" rx="2" fill="#064e3b" />
      <rect x="226" y="128" width="170" height="32" fill="#022c22" opacity="0.8" />
      {/* frascos */}
      <g>
        <rect x="240" y="92" width="22" height="30" rx="4" fill="url(#farm-vidro)" />
        <rect x="243" y="86" width="16" height="8" rx="2" fill="#f0fdf4" />
        <rect x="244" y="102" width="14" height="10" rx="1" fill="#ecfdf5" opacity="0.85" />
      </g>
      <g>
        <rect x="270" y="80" width="28" height="42" rx="5" fill="#f59e0b" opacity="0.85" />
        <rect x="274" y="72" width="20" height="10" rx="2" fill="#fef3c7" />
        <rect x="275" y="94" width="18" height="14" rx="1" fill="#fffbeb" opacity="0.9" />
      </g>
      <g>
        <path d="M352 122v-26l8-14h12l8 14v26z" fill="#38bdf8" opacity="0.75" />
        <rect x="358" y="76" width="16" height="8" rx="2" fill="#e0f2fe" />
      </g>
      {/* cápsula */}
      <Flutua dur={3.4} dy={6}>
        <g transform="rotate(-30 220 60)">
          <rect x="196" y="50" width="48" height="20" rx="10" fill="#f8fafc" />
          <path d="M220 50h14a10 10 0 0 1 0 20h-14z" fill="#ef4444" />
        </g>
      </Flutua>
      {/* comprimidos */}
      <Flutua dur={2.8} dy={5} delay={0.6}>
        <circle cx="384" cy="96" r="7" fill="#fde68a" />
        <path d="M377 96h14" stroke="#d97706" strokeWidth="1.5" />
      </Flutua>
      <Flutua dur={3.1} dy={4} delay={1.2}>
        <ellipse cx="300" cy="140" rx="8" ry="5" fill="#a7f3d0" />
      </Flutua>
    </>
  );
}

/** Inglês: balões de conversa, fone e as listras da bandeira. */
export function CenaIngles() {
  return (
    <>
      {/* listras */}
      <g opacity="0.25">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="230" y={i * 28} width="200" height="14" fill={i % 2 ? "#f8fafc" : "#ef4444"} />
        ))}
        <rect x="330" y="0" width="80" height="56" fill="#1d4ed8" />
      </g>
      {/* balão grande */}
      <Flutua dur={3.2} dy={5}>
        <path d="M232 30h120a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14h-86l-18 16v-16h-16a14 14 0 0 1-14-14V44a14 14 0 0 1 14-14z" fill="#f8fafc" />
        <text x="292" y="67" textAnchor="middle" fontSize="22" fontWeight="900" fill="#1e3a8a" fontFamily="system-ui, sans-serif">
          Hello!
        </text>
      </Flutua>
      {/* balão pequeno */}
      <Flutua dur={2.7} dy={4} delay={0.8}>
        <path d="M300 104h84a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10h-10v12l-14-12h-60a10 10 0 0 1-10-10v-18a10 10 0 0 1 10-10z" fill="#3b82f6" />
        <text x="342" y="128" textAnchor="middle" fontSize="12" fontWeight="800" fill="#eff6ff" fontFamily="system-ui, sans-serif">
          How are you?
        </text>
      </Flutua>
      {/* fone */}
      <Flutua dur={3.6} dy={3} delay={0.3}>
        <path d="M226 132v-14a22 22 0 0 1 44 0v14" fill="none" stroke="#93c5fd" strokeWidth="5" strokeLinecap="round" />
        <rect x="220" y="126" width="12" height="20" rx="5" fill="#2563eb" />
        <rect x="264" y="126" width="12" height="20" rx="5" fill="#2563eb" />
      </Flutua>
      {/* ondas de som */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${384 + i * 6} 36q6 8 0 16`} fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinecap="round">
          <animate attributeName="opacity" values="0;1;0" dur="1.5s" begin={`${i * 0.25}s`} repeatCount={INF} />
        </path>
      ))}
    </>
  );
}

/** Manutenção: placa-mãe com trilhas, chip e ferramentas cruzadas com faíscas. */
export function CenaManutencao() {
  const trilhas = ["M240 20h40v30h30", "M240 140h50v-30h40", "M400 30h-40v40", "M400 130h-30v-30h-20", "M260 80h30"];
  return (
    <>
      <rect x="226" y="6" width="190" height="148" rx="10" fill="#14532d" opacity="0.35" />
      {trilhas.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#fbbf24" strokeWidth="2" strokeOpacity="0.55" strokeDasharray="6 4">
          <animate attributeName="stroke-dashoffset" values="20;0" dur={`${1.2 + i * 0.2}s`} repeatCount={INF} />
        </path>
      ))}
      {/* chip */}
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={296 + i * 9} y="52" width="3" height="8" fill="#d6d3d1" />
            <rect x={296 + i * 9} y="100" width="3" height="8" fill="#d6d3d1" />
            <rect x="282" y={64 + i * 8} width="8" height="3" fill="#d6d3d1" />
            <rect x="340" y={64 + i * 8} width="8" height="3" fill="#d6d3d1" />
          </g>
        ))}
        <rect x="290" y="60" width="50" height="40" rx="4" fill="#1c1917" stroke="#f59e0b" strokeWidth="2" />
        <text x="315" y="85" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fbbf24" fontFamily="monospace">
          CPU
        </text>
      </g>
      {/* chave de fenda + chave inglesa cruzadas */}
      <Flutua dur={3.4} dy={4}>
        <g transform="rotate(40 378 110)">
          <rect x="372" y="70" width="12" height="34" rx="3" fill="#f59e0b" />
          <rect x="376" y="104" width="4" height="34" fill="#e7e5e4" />
        </g>
        <g transform="rotate(-40 378 110)">
          <rect x="375" y="86" width="7" height="52" rx="3" fill="#a8a29e" />
          <path d="M370 82a9 9 0 1 1 17 0l-4-2v6h-9v-6z" fill="#d6d3d1" />
        </g>
      </Flutua>
      {/* faíscas */}
      {[[250, 60], [362, 40], [268, 118]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 6}l2 4 5 2-5 2-2 4-2-4-5-2 5-2z`} fill="#fde68a">
          <animate attributeName="opacity" values="0;1;0" dur="1.6s" begin={`${i * 0.5}s`} repeatCount={INF} />
        </path>
      ))}
    </>
  );
}

/** Design: círculos de cor se sobrepondo, curva bézier com nós e pincel. */
export function CenaDesign() {
  return (
    <>
      <g style={{ mixBlendMode: "screen" }} opacity="0.85">
        <circle cx="300" cy="64" r="34" fill="#ec4899">
          <animate attributeName="cx" values="300;306;300" dur="4s" repeatCount={INF} />
        </circle>
        <circle cx="336" cy="64" r="34" fill="#06b6d4">
          <animate attributeName="cx" values="336;330;336" dur="4s" repeatCount={INF} />
        </circle>
        <circle cx="318" cy="96" r="34" fill="#facc15" />
      </g>
      {/* curva da caneta */}
      <path d="M232 140C260 90 300 150 330 120S380 80 396 110" fill="none" stroke="#f0abfc" strokeWidth="3" strokeLinecap="round" strokeDasharray="220" strokeDashoffset="220">
        <animate attributeName="stroke-dashoffset" values="220;0;0;220" keyTimes="0;0.4;0.8;1" dur="5s" repeatCount={INF} />
      </path>
      <line x1="300" y1="150" x2="330" y2="120" stroke="#f9a8d4" strokeWidth="1" strokeDasharray="2 2" />
      {[[232, 140], [330, 120], [396, 110]].map(([x, y], i) => (
        <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill="#fff" stroke="#db2777" strokeWidth="1.5" />
      ))}
      {/* paleta */}
      <Flutua dur={3.2} dy={5} delay={0.4}>
        <path d="M236 30c22-14 52-6 54 12 1 10-10 10-12 18-2 9 8 14-4 18-24 8-50-6-50-26 0-8 4-16 12-22z" fill="#fdf4ff" />
        {[["#ef4444", 248, 38], ["#3b82f6", 266, 34], ["#22c55e", 280, 46], ["#a855f7", 250, 58]].map(([c, x, y], i) => (
          <circle key={i} cx={x as number} cy={y as number} r="5" fill={c as string} />
        ))}
      </Flutua>
      {/* pincel */}
      <Flutua dur={2.9} dy={4} delay={1}>
        <g transform="rotate(35 380 40)">
          <rect x="376" y="14" width="7" height="34" rx="3" fill="#a16207" />
          <rect x="375" y="46" width="9" height="6" fill="#d4d4d8" />
          <path d="M375 52h9l-4 14z" fill="#ec4899" />
        </g>
      </Flutua>
    </>
  );
}

/** Técnicas Administrativas: gráfico subindo, pastas, documento e calendário. */
export function CenaAdministrativo() {
  const barras = [26, 44, 36, 62, 80];
  return (
    <>
      {/* gráfico */}
      <rect x="292" y="40" width="104" height="96" rx="8" fill="#082f49" opacity="0.8" />
      {barras.map((h, i) => (
        <rect key={i} x={302 + i * 18} y={128 - h} width="12" height={h} rx="2" fill={i === barras.length - 1 ? "#38bdf8" : "#0ea5e9"} opacity={0.6 + i * 0.1}>
          <animate attributeName="height" values={`0;${h};${h}`} keyTimes="0;0.3;1" dur="4s" repeatCount={INF} />
          <animate attributeName="y" values={`128;${128 - h};${128 - h}`} keyTimes="0;0.3;1" dur="4s" repeatCount={INF} />
        </rect>
      ))}
      <path d="M306 100l18-14 18 8 18-22 18-14" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
      {/* pastas */}
      <g>
        <path d="M228 96h22l6 6h30v44h-58z" fill="#f59e0b" />
        <path d="M228 108h58v38h-58z" fill="#fbbf24" />
        <path d="M234 88h22l6 6h30v8h-58z" fill="#0ea5e9" opacity="0.8" />
      </g>
      {/* documento */}
      <Flutua dur={3.3} dy={5}>
        <path d="M238 18h34l10 10v44h-44z" fill="#f8fafc" />
        <path d="M272 18v10h10" fill="#cbd5e1" />
        {[34, 42, 50, 58].map((y) => (
          <rect key={y} x="244" y={y} width={y === 58 ? 18 : 30} height="3" rx="1.5" fill="#94a3b8" />
        ))}
      </Flutua>
      {/* calendário */}
      <Flutua dur={2.8} dy={4} delay={0.7}>
        <rect x="350" y="6" width="36" height="30" rx="4" fill="#f8fafc" />
        <rect x="350" y="6" width="36" height="9" rx="3" fill="#ef4444" />
        <text x="368" y="32" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0f172a" fontFamily="system-ui, sans-serif">
          19
        </text>
      </Flutua>
    </>
  );
}
