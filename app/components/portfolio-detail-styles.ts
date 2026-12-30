// Estilos compartidos para las páginas de detalle de proyectos y servicios.
// Lenguaje visual de /proyectos (dark premium, acento cyan).
// Se mantienen todos los nombres de clase anteriores para no romper otras páginas.
export const PORTFOLIO_DETAIL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');

  @keyframes pd-rise {
    from { opacity: 0; transform: translateY(26px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  @keyframes pd-fade {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  @keyframes pd-zoom {
    from { transform: scale(1.12); opacity: 0.35; }
    to   { transform: scale(1);    opacity: 1; }
  }

  @keyframes pd-ping {
    0%   { box-shadow: 0 0 0 0 rgba(34,197,94,0.55); }
    100% { box-shadow: 0 0 0 9px rgba(34,197,94,0); }
  }

  @keyframes pd-shimmer {
    from { background-position: 200% 0; }
    to   { background-position: -200% 0; }
  }

  /* ───────── raíz / layout ───────── */
  .pd-root {
    background:
      radial-gradient(60% 38% at 12% 0%, rgba(0,191,255,0.10), transparent 70%),
      radial-gradient(50% 30% at 88% 8%, rgba(0,191,255,0.06), transparent 70%),
      #141313;
    color: #f3f1f0;
    font-family: 'Inter', sans-serif;
    min-height: 110vh;
  }

  .pd-wrap {
    max-width: 1500px;
    margin: 0 auto;
    padding: 32px clamp(10px, 5vw, 64px) 42px;
  }

  .pd-rise   { animation: pd-rise 0.7s cubic-bezier(.22,1,.36,1) both; }
  .pd-rise-1 { animation: pd-rise 0.7s cubic-bezier(.22,1,.36,1) 0.08s both; }
  .pd-rise-2 { animation: pd-rise 0.7s cubic-bezier(.22,1,.36,1) 0.16s both; }
  .pd-rise-3 { animation: pd-rise 0.7s cubic-bezier(.22,1,.36,1) 0.24s both; }

  /* ───────── revelado al hacer scroll ───────── */
  .pd-reveal { opacity: 0; }
  .pd-reveal.is-in { opacity: 1; transition: opacity 0.6s ease; }

  .pd-reveal.is-in .pd-section-head,
  .pd-reveal.is-in .pd-item {
    animation: pd-rise 0.75s cubic-bezier(.22,1,.36,1) backwards;
  }

  .pd-reveal.is-in .pd-item { animation-delay: calc(var(--i, 0) * 70ms + 80ms); }

  /* ───────── back link ───────── */
  .pd-back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 40px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #9a9695;
    text-decoration: none;
    transition: color 0.25s, gap 0.25s;
  }
  .pd-back:hover { color: #fff; gap: 12px; }
  .pd-back .material-icons-round { font-size: 18px; }

  /* ───────── tipografía ───────── */
  .pd-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    margin-bottom: 20px;
    padding: 6px 14px 6px 12px;
    border-radius: 999px;
    border: 1px solid rgba(0,191,255,0.28);
    background: rgba(0,191,255,0.08);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #00bfff;
  }
  .pd-eyebrow::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #00bfff;
    box-shadow: 0 0 10px #00bfff;
  }

  .pd-h1 {
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(2.3rem, 5.4vw, 4.4rem);
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1.02;
    margin: 0 0 22px;
    max-width: 18ch;
    color: #fff;
    text-wrap: balance;
  }

  .pd-h2 {
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1.8rem, 3.8vw, 2.9rem);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.08;
    margin: 0;
    color: #fff;
    text-wrap: balance;
  }

  .pd-lead {
    margin: 0;
    font-size: 1.1rem;
    line-height: 1.7;
    color: #8c8887;
    max-width: 58ch;
  }

  .pd-body {
    margin: 0;
    font-size: 1rem;
    line-height: 1.78;
    color: #b9b5b4;
    max-width: 66ch;
  }

  .pd-muted { color: #6f6b6a; }

  /* ───────── badges / chips / tags ───────── */
  .pd-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 13px;
    border-radius: 999px;
    border: 1px solid rgba(255,255,255,0.14);
    background: rgba(20,19,19,0.62);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
  }

  .pd-badge-cyan {
    border-color: rgba(0,191,255,0.4);
    color: #00bfff;
    background: rgba(0,191,255,0.1);
  }

  .pd-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .pd-dot.prod  { background: #22c55e; box-shadow: 0 0 10px #22c55e88; animation: pd-ping 1.8s ease-out infinite; }
  .pd-dot.dev   { background: #f5b942; box-shadow: 0 0 10px #f5b94288; }
  .pd-dot.maint { background: #8b8f98; }

  .pd-tag {
    padding: 4px 11px;
    border-radius: 8px;
    border: 1px solid #2d2b2b;
    font-size: 12px;
    font-weight: 500;
    color: #a6a2a1;
    background: rgba(255,255,255,0.02);
  }

  /* ───────── botones ───────── */
  .pd-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 15px 32px;
    border-radius: 999px;
    background: #00bfff;
    color: #04141a;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
    border: 0;
    cursor: pointer;
    transition: transform 0.25s cubic-bezier(.22,1,.36,1), box-shadow 0.25s, background 0.25s;
  }
  .pd-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 38px -10px rgba(0,191,255,0.7);
    color: #04141a;
  }
  .pd-btn:active { transform: translateY(0); }
  .pd-btn svg { width: 18px; height: 18px; flex-shrink: 0; }
  .pd-btn .material-icons-round { font-size: 19px; }

  .pd-btn-ghost {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 14px 30px;
    border-radius: 999px;
    border: 1px solid #00bfff66;
    background: transparent;
    color: #00bfff;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: background 0.25s, color 0.25s, transform 0.25s;
  }
  .pd-btn-ghost:hover { background: #00bfff; color: #04141a; transform: translateY(-2px); }

  /* ───────── cards genéricas + spotlight ───────── */
  .pd-card {
    position: relative;
    border-radius: 22px;
    border: 1px solid #262424;
    background: #1a1919;
    overflow: hidden;
    transition: border-color 0.3s, transform 0.35s cubic-bezier(.22,1,.36,1), box-shadow 0.3s;
  }
  .pd-card:hover {
    border-color: rgba(0,191,255,0.38);
    transform: translateY(-3px);
    box-shadow: 0 18px 40px -18px rgba(0,0,0,0.7);
  }

  .pd-spot { position: relative; overflow: hidden; }
  .pd-spot::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s;
    background: radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(0,191,255,0.13), transparent 60%);
  }
  .pd-spot:hover::before { opacity: 1; }

  /* ───────── secciones ───────── */
  .pd-section { margin-bottom: 120px; }
  .pd-section:last-child { margin-bottom: 0; }

  .pd-section-head {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px 56px;
    align-items: end;
    margin: 0 0 52px;
  }
  .pd-section-head .pd-lead { max-width: 52ch; }

  @media (min-width: 900px) {
    .pd-section-head:not(.solo) { grid-template-columns: 1.05fr 0.95fr; }
  }

  /* ───────── hero ───────── */
  .pd-hero {
    position: relative;
    display: flex;
    align-items: flex-end;
    min-height: clamp(460px, 68vh, 700px);
    border-radius: 32px;
    overflow: hidden;
    border: 1px solid #2a2828;
    background: #1a1919;
    margin-bottom: 120px;
  }
  .pd-hero-media {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    animation: pd-zoom 1.8s cubic-bezier(.22,1,.36,1) both;
  }
  .pd-hero-media::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(20,19,19,0.72) 0%, rgba(20,19,19,0) 68%),
      linear-gradient(to top, rgba(20,19,19,0.97) 4%, rgba(20,19,19,0.5) 48%, rgba(20,19,19,0.12) 100%);
  }
  .pd-hero-fallback {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(70% 120% at 15% 0%, rgba(0,191,255,0.16), transparent 65%),
      linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px) 0 0 / 56px 56px,
      linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px) 0 0 / 56px 56px,
      #1a1919;
    -webkit-mask-image: linear-gradient(to bottom, #000 40%, rgba(0,0,0,0.5));
    mask-image: linear-gradient(to bottom, #000 40%, rgba(0,0,0,0.5));
  }
  .pd-hero-inner {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 840px;
    padding: clamp(32px, 6vw, 72px);
  }
  .pd-hero .pd-h1 { max-width: 16ch; margin-bottom: 20px; font-size: clamp(2.4rem, 6vw, 4.9rem); }
  .pd-hero .pd-lead { margin: 0 0 34px; color: #cfcac9; font-size: 1.15rem; }

  .pd-hero-inner > * { animation: pd-rise 0.8s cubic-bezier(.22,1,.36,1) both; }
  .pd-hero-inner > *:nth-child(1) { animation-delay: 0.15s; }
  .pd-hero-inner > *:nth-child(2) { animation-delay: 0.27s; }
  .pd-hero-inner > *:nth-child(3) { animation-delay: 0.39s; }

  /* ───────── contenido / about ───────── */
  .pd-split {
    display: grid;
    grid-template-columns: 1fr;
    gap: clamp(32px, 5vw, 72px);
    align-items: center;
  }
  @media (min-width: 900px) {
    .pd-split.has-img { grid-template-columns: 1.05fr 0.95fr; }
    .pd-split.reversed.has-img { grid-template-columns: 0.95fr 1.05fr; }
    .pd-split.reversed.has-img .pd-split-img { order: -1; }
  }

  .pd-copy { display: flex; flex-direction: column; gap: 20px; }
  .pd-copy-lead {
    margin: 0;
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1.2rem, 2vw, 1.45rem);
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.01em;
    color: #f3f1f0;
    max-width: 44ch;
  }

  .pd-split-img { position: relative; isolation: isolate; }
  .pd-split-img img {
    width: 100%;
    display: block;
    border-radius: 24px;
    border: 1px solid #2a2828;
    box-shadow: 0 30px 60px -30px rgba(0,0,0,0.8);
  }
  .pd-split.reversed .pd-split-img::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: 24px;
    border: 1px solid rgba(0,191,255,0.3);
    transform: translate(-16px, 16px);
  }

  /* ───────── features ───────── */
  .pd-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 20px;
  }

  .pd-feature {
    padding: 30px 28px 32px;
    border-radius: 22px;
    border: 1px solid #262424;
    background: #1a1919;
    transition: border-color 0.3s, transform 0.35s cubic-bezier(.22,1,.36,1);
  }
  .pd-feature:hover { border-color: rgba(0,191,255,0.38); transform: translateY(-4px); }

  .pd-feature-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 50px;
    height: 50px;
    border-radius: 15px;
    margin-bottom: 22px;
    background: rgba(0,191,255,0.1);
    border: 1px solid rgba(0,191,255,0.25);
    color: #00bfff;
    transition: background 0.3s, color 0.3s, transform 0.35s cubic-bezier(.22,1,.36,1);
  }
  .pd-feature:hover .pd-feature-icon { background: #00bfff; color: #04141a; transform: rotate(-6deg) scale(1.05); }
  .pd-feature-icon .material-icons-round { font-size: 24px; }

  .pd-feature h3,
  .pd-feature h2 {
    margin: 0 0 10px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.15rem;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.015em;
  }
  .pd-feature p {
    margin: 0;
    font-size: 0.94rem;
    line-height: 1.7;
    color: #9a9695;
  }

  a.pd-feature,
  .pd-feature-link {
    display: flex;
    flex-direction: column;
    height: 100%;
    text-decoration: none;
    color: inherit;
  }
  .pd-feature .pd-feature-foot {
    margin-top: auto;
    padding-top: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .pd-feature .pd-feature-go {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #00bfff;
  }
  .pd-feature .pd-feature-go svg { width: 14px; height: 14px; transition: transform 0.25s; }
  .pd-feature:hover .pd-feature-go svg { transform: translateX(4px); }

  /* ───────── stats ───────── */
  .pd-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 1px;
    overflow: hidden;
    border-radius: 26px;
    border: 1px solid #262424;
    background: #262424;
  }
  .pd-stat {
    padding: 44px 30px;
    background:
      radial-gradient(90% 120% at 50% 0%, rgba(0,191,255,0.09), transparent 70%),
      #1a1919;
  }
  .pd-stat-num {
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(2.6rem, 5vw, 4rem);
    font-weight: 700;
    letter-spacing: -0.04em;
    color: #fff;
    line-height: 1;
    margin-bottom: 12px;
    font-variant-numeric: tabular-nums;
  }
  .pd-stat-label {
    max-width: 22ch;
    font-size: 0.92rem;
    font-weight: 500;
    line-height: 1.5;
    color: #9a9695;
  }

  /* ───────── testimonios ───────── */
  .pd-quote {
    display: flex;
    flex-direction: column;
    gap: 22px;
    padding: 32px 30px;
    border-radius: 22px;
    border: 1px solid #262424;
    background: #1a1919;
    transition: border-color 0.3s, transform 0.35s cubic-bezier(.22,1,.36,1);
  }
  .pd-quote:hover { border-color: rgba(0,191,255,0.38); transform: translateY(-3px); }

  .pd-quote-mark { width: 30px; height: 30px; color: #00bfff; opacity: 0.85; flex-shrink: 0; }

  .pd-quote-text {
    margin: 0;
    font-size: 1.02rem;
    line-height: 1.75;
    color: #d6d2d1;
  }
  .pd-quote-person {
    display: flex;
    align-items: center;
    gap: 13px;
    margin-top: auto;
    padding-top: 22px;
    border-top: 1px solid #262424;
  }
  .pd-quote-avatar {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid #2d2b2b;
  }
  .pd-quote-avatar-fallback {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #00bfff;
    color: #04141a;
    font-family: 'Space Grotesk', sans-serif;
    font-weight: 700;
    font-size: 1.05rem;
  }
  .pd-quote-name { font-weight: 600; font-size: 0.97rem; color: #fff; }
  .pd-quote-role { font-size: 0.84rem; color: #8c8887; }

  /* testimonio único: formato destacado */
  .pd-quote-featured {
    gap: 32px;
    padding: clamp(32px, 5vw, 64px);
    border-radius: 28px;
    background:
      radial-gradient(70% 120% at 0% 0%, rgba(0,191,255,0.10), transparent 65%),
      #1a1919;
  }
  .pd-quote-featured .pd-quote-mark { width: 44px; height: 44px; }
  .pd-quote-featured .pd-quote-text {
    max-width: 30ch;
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1.5rem, 3.2vw, 2.5rem);
    font-weight: 500;
    line-height: 1.28;
    letter-spacing: -0.02em;
    color: #fff;
  }
  .pd-quote-featured .pd-quote-person { border-top: 0; padding-top: 0; }

  /* ───────── FAQ (acordeón) ───────── */
  .pd-faq {
    border-top: 1px solid #262424;
  }
  .pd-acc-item { border-bottom: 1px solid #262424; }

  .pd-acc-q {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: 28px 4px;
    border: 0;
    background: transparent;
    color: #d6d2d1;
    text-align: left;
    cursor: pointer;
    font-family: 'Space Grotesk', sans-serif;
    font-size: clamp(1.05rem, 1.8vw, 1.3rem);
    font-weight: 600;
    letter-spacing: -0.015em;
    transition: color 0.25s;
  }
  .pd-acc-q:hover,
  .pd-acc-item.is-open .pd-acc-q { color: #fff; }

  .pd-acc-icon {
    position: relative;
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1px solid #353232;
    transition: background 0.3s, border-color 0.3s;
  }
  .pd-acc-icon::before,
  .pd-acc-icon::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 14px;
    height: 2px;
    margin: -1px 0 0 -7px;
    border-radius: 2px;
    background: #00bfff;
    transition: transform 0.35s cubic-bezier(.22,1,.36,1), background 0.3s;
  }
  .pd-acc-icon::after { transform: rotate(90deg); }
  .pd-acc-q:hover .pd-acc-icon { border-color: rgba(0,191,255,0.5); }
  .pd-acc-item.is-open .pd-acc-icon { background: #00bfff; border-color: #00bfff; }
  .pd-acc-item.is-open .pd-acc-icon::before,
  .pd-acc-item.is-open .pd-acc-icon::after { background: #04141a; }
  .pd-acc-item.is-open .pd-acc-icon::after { transform: rotate(0deg); }

  .pd-acc-panel {
    display: grid;
    grid-template-rows: 0fr;
    visibility: hidden;
    transition: grid-template-rows 0.4s cubic-bezier(.22,1,.36,1), visibility 0s 0.4s;
  }
  .pd-acc-item.is-open .pd-acc-panel {
    grid-template-rows: 1fr;
    visibility: visible;
    transition-delay: 0s;
  }
  .pd-acc-panel > div { overflow: hidden; min-height: 0; }
  .pd-acc-a {
    padding: 0 64px 30px 4px;
    max-width: 72ch;
    font-size: 1rem;
    line-height: 1.75;
    color: #9a9695;
  }

  /* ───────── galería + lightbox ───────── */
  .pd-gallery {
    columns: 3 260px;
    column-gap: 16px;
  }
  .pd-gallery-item {
    position: relative;
    display: block;
    width: 100%;
    margin: 0 0 16px;
    padding: 0;
    border: 1px solid #262424;
    border-radius: 20px;
    overflow: hidden;
    background: #1a1919;
    break-inside: avoid;
    cursor: zoom-in;
    transition: border-color 0.3s;
  }
  .pd-gallery-item img {
    display: block;
    width: 100%;
    height: auto;
    transition: transform 0.8s cubic-bezier(.22,1,.36,1);
  }
  .pd-gallery-item:hover { border-color: rgba(0,191,255,0.4); }
  .pd-gallery-item:hover img { transform: scale(1.05); }

  .pd-gallery-zoom {
    position: absolute;
    right: 12px;
    bottom: 12px;
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #00bfff;
    color: #04141a;
    opacity: 0;
    transform: translateY(8px) scale(0.9);
    transition: opacity 0.3s, transform 0.3s cubic-bezier(.22,1,.36,1);
  }
  .pd-gallery-zoom svg { width: 18px; height: 18px; }
  .pd-gallery-item:hover .pd-gallery-zoom,
  .pd-gallery-item:focus-visible .pd-gallery-zoom { opacity: 1; transform: none; }

  .pd-lb {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgba(10,10,10,0.94);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);
    animation: pd-fade 0.25s ease both;
  }
  .pd-lb-img {
    max-width: min(94vw, 1400px);
    max-height: 84vh;
    border-radius: 14px;
    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.9);
    animation: pd-rise 0.45s cubic-bezier(.22,1,.36,1) both;
  }
  .pd-lb-btn {
    position: absolute;
    display: grid;
    place-items: center;
    width: 48px;
    height: 48px;
    border: 1px solid rgba(255,255,255,0.16);
    border-radius: 50%;
    background: rgba(26,25,25,0.8);
    color: #fff;
    cursor: pointer;
    transition: background 0.25s, color 0.25s, border-color 0.25s;
  }
  .pd-lb-btn:hover { background: #00bfff; color: #04141a; border-color: #00bfff; }
  .pd-lb-btn svg { width: 20px; height: 20px; }
  .pd-lb-close { top: 20px; right: 20px; }
  .pd-lb-prev  { left: 20px;  top: 50%; margin-top: -24px; }
  .pd-lb-next  { right: 20px; top: 50%; margin-top: -24px; }
  .pd-lb-count {
    position: absolute;
    bottom: 22px;
    left: 50%;
    transform: translateX(-50%);
    padding: 7px 16px;
    border-radius: 999px;
    background: rgba(26,25,25,0.8);
    border: 1px solid rgba(255,255,255,0.12);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 600;
    color: #d6d2d1;
  }

  /* ───────── CTA ───────── */
  .pd-cta-panel {
    position: relative;
    border-radius: 32px;
    border: 1px solid #2a2828;
    padding: clamp(48px, 8vw, 104px) clamp(24px, 6vw, 72px);
    text-align: center;
    overflow: hidden;
    background:
      radial-gradient(60% 120% at 50% 0%, rgba(0,191,255,0.16), transparent 70%),
      radial-gradient(40% 60% at 50% 120%, rgba(0,191,255,0.08), transparent 70%),
      #1a1919;
  }
  .pd-cta-panel .pd-h2 {
    max-width: 18ch;
    margin: 0 auto 18px;
    font-size: clamp(2rem, 4.6vw, 3.4rem);
  }
  .pd-cta-panel .pd-lead { margin: 0 auto 10px; }

  /* ───────── proyectos relacionados ───────── */
  .pd-related {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: 22px;
  }
  .pd-related-card {
    display: flex;
    flex-direction: column;
    border-radius: 24px;
    border: 1px solid #262424;
    background: #1a1919;
    overflow: hidden;
    text-decoration: none;
    color: inherit;
    transition: border-color 0.3s, transform 0.35s cubic-bezier(.22,1,.36,1);
  }
  .pd-related-card:hover { border-color: rgba(0,191,255,0.4); transform: translateY(-5px); }

  .pd-related-media {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: linear-gradient(135deg, #222020, #121111);
  }
  .pd-related-media::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, #1a1919 0%, rgba(26,25,25,0) 50%);
    pointer-events: none;
  }
  .pd-related-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.8s cubic-bezier(.22,1,.36,1);
  }
  .pd-related-card:hover .pd-related-media img { transform: scale(1.07); }

  .pd-related-chip { position: absolute; top: 14px; left: 14px; z-index: 2; }

  .pd-related-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
    padding: 6px 24px 24px;
  }
  .pd-related-name {
    margin: 0;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.2rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #fff;
  }
  .pd-related-desc {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.62;
    color: #9a9695;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .pd-related-go {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-top: 10px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #00bfff;
    transition: gap 0.25s;
  }
  .pd-related-go svg { width: 14px; height: 14px; }
  .pd-related-card:hover .pd-related-go { gap: 12px; }

  /* ───────── fallback (detalle simple) ───────── */
  .pd-cover {
    border-radius: 28px;
    overflow: hidden;
    border: 1px solid #262424;
    margin-bottom: 56px;
    background: #1a1919;
  }
  .pd-cover img { width: 100%; display: block; max-height: 560px; object-fit: cover; }

  .pd-img-link { display: block; }
  .pd-img-link img { transition: filter 0.3s ease, transform 0.3s ease; }
  .pd-img-link:hover img { filter: brightness(1.08); }

  .pd-meta-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
    margin-bottom: 28px;
  }

  .pd-price {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #00bfff;
  }

  .pd-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    padding: 80px 24px;
    text-align: center;
    border-radius: 24px;
    border: 1px dashed #2d2b2b;
  }

  /* ───────── skeleton ───────── */
  .pd-skel {
    height: 420px;
    border-radius: 24px;
    border: 1px solid #262424;
    background: linear-gradient(100deg, #1a1919 30%, #242222 50%, #1a1919 70%);
    background-size: 200% 100%;
    animation: pd-shimmer 1.6s linear infinite;
  }

  /* ───────── foco ───────── */
  .pd-btn:focus-visible,
  .pd-btn-ghost:focus-visible,
  .pd-back:focus-visible,
  .pd-related-card:focus-visible,
  .pd-acc-q:focus-visible,
  .pd-gallery-item:focus-visible,
  .pd-lb-btn:focus-visible {
    outline: 2px solid #00bfff;
    outline-offset: 3px;
  }

  /* ───────── responsive ───────── */
  @media (max-width: 760px) {
    .pd-wrap { padding-top: 56px; }
    .pd-section { margin-bottom: 80px; }
    .pd-hero { margin-bottom: 80px; border-radius: 24px; min-height: 480px; }
    .pd-section-head { margin-bottom: 36px; }
    .pd-split.reversed .pd-split-img::before { transform: translate(-9px, 9px); }
    .pd-stat { padding: 32px 22px; }
    .pd-acc-a { padding-right: 8px; }
    .pd-lb-prev { left: 10px; }
    .pd-lb-next { right: 10px; }
    .pd-lb-close { top: 12px; right: 12px; }
  }

  /* ───────── artículo de blog a ancho completo ───────── */
  .blog-wide .pd-body { max-width: none; }
  .blog-wide .pd-lead { max-width: none; }
  .blog-wide .pd-h1 { max-width: none; font-size: clamp(2.4rem, 6vw, 4.9rem); text-wrap: wrap; }
  .blog-wide .pd-h2 { text-wrap: wrap; }

  /* ───────── accesibilidad ───────── */
  @media (prefers-reduced-motion: reduce) {
    .pd-rise, .pd-rise-1, .pd-rise-2, .pd-rise-3,
    .pd-hero-media, .pd-hero-inner > *,
    .pd-reveal.is-in .pd-section-head,
    .pd-reveal.is-in .pd-item,
    .pd-lb, .pd-lb-img { animation: none; }
    .pd-reveal { opacity: 1; }
    .pd-dot.prod, .pd-skel { animation: none; }
    .pd-card, .pd-feature, .pd-feature-icon, .pd-quote, .pd-related-card, .pd-related-media img,
    .pd-gallery-item img, .pd-gallery-zoom, .pd-btn, .pd-btn-ghost, .pd-back,
    .pd-acc-panel, .pd-acc-icon::before, .pd-acc-icon::after { transition: none; }
  }

/* ───────── análisis geométrico (FODA) ───────── */
  .pd-analysis,
  .pd-analysis-cards {
    --surface: #ffffff;
    --ink: #1c2333;
    --muted: #55617a;
    --edge: #8399d8;
    --guide: #abb8da;
    --tint: rgba(85,119,208,0.07);
  }
  .dark .pd-analysis,
  .dark .pd-analysis-cards {
    --surface: #1a1919;
    --ink: #ffffff;
    --muted: #b0acab;
    --guide: #4a5578;
    --tint: rgba(131,153,216,0.1);
  }

  .pd-analysis {
    position: relative;
    width: 100%;
    max-width: 700px;
    aspect-ratio: 900 / 720;
    margin: 0 auto;
  }
  .pd-analysis-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .pd-analysis-shape {
    fill: var(--tint);
    stroke: var(--edge);
    stroke-width: 4;
    stroke-linejoin: round;
  }
  .pd-analysis-spoke {
    stroke: var(--guide);
    stroke-width: 2;
    stroke-dasharray: 8 8;
    transition: stroke 0.25s;
  }
  .pd-analysis-spoke.is-active { stroke: var(--c); stroke-width: 3; }
  .pd-analysis-dot { cursor: pointer; transition: r 0.25s; }

  .pd-analysis-center {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: grid;
    place-items: center;
    width: 20%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--surface);
    border: 2px solid var(--guide);
    text-align: center;
  }
  .pd-analysis-center strong {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.05rem;
    color: var(--ink);
  }

  .pd-analysis-label {
    position: absolute;
    transform: translate(-50%, -50%);
    min-width: 110px;
    max-width: 24%;
    padding: 10px 16px;
    border-radius: 12px;
    border: 2px solid var(--c);
    background: color-mix(in srgb, var(--c) 12%, var(--surface));
    color: color-mix(in srgb, var(--c) 70%, var(--ink));
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.95rem;
    font-weight: 600;
    line-height: 1.25;
    text-align: center;
    cursor: pointer;
    z-index: 2;
    transition: box-shadow 0.25s, transform 0.25s;
  }
  .pd-analysis-label.is-active,
  .pd-analysis-label:focus-visible {
    transform: translate(-50%, -50%) scale(1.06);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 28%, transparent);
    outline: none;
  }

  /* cuadro completo en el centro */
  .pd-analysis-card {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(310px, 46%);
    max-height: 62%;
    overflow-y: auto;
    padding: 20px 22px;
    border-radius: 16px;
    background: #000000;
    border: 2px solid var(--c);
    box-shadow: 0 20px 45px -18px rgba(20,30,60,0.45);
    z-index: 5;
    pointer-events: none;
    animation: pd-fade 0.2s ease both;
  }
  .pd-analysis-card.is-pinned { pointer-events: auto; }
  .pd-analysis-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }
  .pd-analysis-card h4 {
    flex: 1;
    margin: 0;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.1rem;
    font-weight: 700;
    color: #ffffff;
  }
  .pd-analysis-close {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 1px solid var(--c);
    background: transparent;
    color: #ffffff;
    cursor: pointer;
  }
  .pd-analysis-close:hover { color: #ffffff; background: var(--c); }
  .pd-analysis-close svg { width: 14px; height: 14px; }

  /* texto (párrafo o viñetas) */
  .pd-analysis-text {
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.92rem;
    line-height: 1.55;
    color: #ffffff;
    overflow-wrap: anywhere;
  }
  .pd-analysis-text li {
    position: relative;
    padding-left: 16px;
    margin-top: 4px;
  }
  .pd-analysis-text li::before {
    content: "•";
    position: absolute;
    left: 0;
    color: var(--c);
  }

  /* tarjetas en formación geométrica */
  .pd-analysis-cards {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 12px;
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
  }
  .pd-analysis-tile {
    grid-column: var(--col);
    min-width: 0;
    padding: 24px 28px;
    border-radius: 20px;
    background: #000000;
    border: 2px solid var(--c);
  }
  .pd-analysis-tile h3 {
    margin: 0 0 12px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.15rem;
    font-weight: 700;
    color: #ffffff;
  }
  .pd-analysis-text {
    color: #ffffff;
  }
  .pd-analysis-text li::before {
    color: var(--c);
  }
  .pd-analysis-cards.is-mobile-only { display: none; }

  @media (max-width: 768px) {
    .pd-analysis { display: none; }
    .pd-analysis-cards.is-mobile-only { display: grid; }
    .pd-analysis-tile { grid-column: 1 / -1; }
  }
`;