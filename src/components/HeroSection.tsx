"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { useLanguage } from "@/lib/LanguageContext";
import css from "./HeroSection.module.css";

/*
 * Scroll-told intro. One render(p) function draws the whole scene for a scroll
 * position p (0 → 1), so scrubbing backwards always works.
 *
 *   0.00  curtain closed, title        0.61  spices implode → powder burst
 *   0.07  curtain opens                0.64  samosa appears, then opens
 *   0.17  Mom's Kitchen                0.84  curtain returns, hand presents
 *   0.36  Tulum                        0.90  crown lands
 */

type Spice = {
  name: string;
  /** Position at distance 1, in vmin from the centre. */
  x: number;
  y: number;
  /** Starting distance from the camera. */
  z: number;
  size: number;
  rot: number;
  /** Core spices get ground in the burst, then settle here (vw / vh from centre). */
  end?: [number, number, number];
};

const SPICES: Spice[] = [
  { name: "anise",     x: -46, y: -24, z: 1.0,  size: 30, rot: -14 },
  { name: "chili",     x: 50,  y: 27,  z: 0.95, size: 40, rot: -22 },
  { name: "cinnamon",  x: 58,  y: -30, z: 1.25, size: 42, rot: 12 },
  { name: "cardamom",  x: -56, y: 36,  z: 1.2,  size: 21, rot: 20 },
  { name: "cilantro",  x: -20, y: 47,  z: 1.5,  size: 32, rot: -30 },
  { name: "clove",     x: 22,  y: -46, z: 1.45, size: 15, rot: 40 },
  { name: "bay",       x: -78, y: 4,   z: 1.75, size: 38, rot: 60 },
  { name: "ginger",    x: 84,  y: 6,   z: 1.85, size: 34, rot: 8 },
  { name: "turmeric",  x: 62,  y: -36, z: 2.3,  size: 36, rot: -18 },
  { name: "cardamom",  x: 40,  y: 46,  z: 2.45, size: 18, rot: -50 },
  { name: "anise",     x: 66,  y: 34,  z: 2.8,  size: 27, rot: 30 },
  { name: "chili",     x: -62, y: -40, z: 3.0,  size: 36, rot: 150 },
  { name: "bay",       x: -58, y: 44,  z: 3.3,  size: 34, rot: -20 },
  { name: "clove",     x: -44, y: -44, z: 3.6,  size: 14, rot: -30 },
  { name: "anise",     x: -52, y: 26,  z: 4.05, size: 28, rot: 10,  end: [-37, -30, 0.55] },
  { name: "chili",     x: 50,  y: -28, z: 4.1,  size: 38, rot: 24,  end: [38, 34, 0.6] },
  { name: "turmeric",  x: 56,  y: 30,  z: 4.25, size: 34, rot: -12, end: [36, -33, 0.5] },
  { name: "cinnamon",  x: -56, y: -30, z: 4.3,  size: 40, rot: -40, end: [-38, 32, 0.5] },
  { name: "cilantro",  x: 6,   y: -46, z: 4.2,  size: 30, rot: 70,  end: [-21, -35, 0.5] },
  { name: "ginger",    x: -8,  y: 48,  z: 4.4,  size: 30, rot: 0,   end: [40, 3, 0.42] },
  { name: "cardamom",  x: 70,  y: 0,   z: 4.5,  size: 18, rot: 15,  end: [24, -36, 0.55] },
  { name: "clove",     x: -70, y: 0,   z: 4.5,  size: 14, rot: 60,  end: [-29, 4, 0.7] },
];

const COPY = {
  title:  { es: "Empanadas de la India", en: "Empanadas de la India" },
  hint:   { es: "Desliza para abrir el telón", en: "Scroll to open the curtain" },
  skip:   { es: "Saltar intro", en: "Skip intro" },
  home:   { es: ["Todo empezó", "en la cocina", "de mamá."], en: ["It all began", "in mom's", "kitchen."] },
  homeP:  { es: "Las recetas originales de Mom's Kitchen siguen siendo las nuestras.", en: "The original Mom's Kitchen recipes are still the ones we cook." },
  tulum:  { es: ["De la India", "a Tulum."], en: ["From India", "to Tulum."] },
  tulumP: { es: "En 2020 abrimos el telón en Tulum, con el mismo sabor de casa.", en: "In 2020 we raised the curtain in Tulum, with the same taste of home." },
  grind:  { es: ["Especias", "molidas", "hoy mismo."], en: ["Spices", "ground", "this morning."] },
  grindP: { es: "Comino, cilantro, jengibre y cúrcuma. Frescas cada día.", en: "Cumin, coriander, ginger and turmeric. Fresh every day." },
  open:   { es: ["Ábrela."], en: ["Open it."] },
  openP:  { es: "Doblada a mano. Por dentro, paneer suave, masala y hierbas frescas.", en: "Folded by hand. Inside, soft paneer, masala and fresh herbs." },
  king:   { es: ["Nace", "un rey."], en: ["A king", "is born."] },
  menu:   { es: "Ver el menú", en: "See the menu" },
  order:  { es: "Ordenar", en: "Order now" },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => t * t * (3 - 2 * t);
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const inn = (t: number) => t * t * t;
/** Overshoots, then settles: the crown's landing. */
const back = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

const goTo = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });

/* eslint-disable @next/next/no-img-element */
const Layer = ({ name, className }: { name: string; className?: string }) => (
  <img src={asset(`/intro/${name}.webp`)} alt="" className={className} draggable={false} />
);

export default function HeroSection() {
  const { lang } = useLanguage();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    if (!section) return;

    const all = Array.from(section.querySelectorAll<HTMLElement>("[data-k]"));
    const k = Object.fromEntries(all.map((el) => [el.dataset.k, el])) as Record<string, HTMLElement>;
    const spices = Array.from(section.querySelectorAll<HTMLElement>("[data-spice]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let vw = 0, vh = 0, vmin = 0, phone = false;
    let p = 0, mx = 0, my = 0, tx = 0, ty = 0;
    let frame = 0, visible = false, first = true;

    const measure = () => {
      vw = window.innerWidth;
      vh = k.stage.clientHeight;
      vmin = Math.min(vw, vh) / 100;
      phone = vw < 768;
    };

    const set = (el: HTMLElement, transform: string, opacity: number) => {
      el.style.transform = transform;
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = opacity < 0.005 ? "hidden" : "visible";
    };

    /** Text block: rises in, holds, lifts away. */
    const act = (el: HTMLElement, p: number, a: number, b: number, c = 2, d = 3) => {
      const i = out(seg(p, a, b)), o = inn(seg(p, c, d));
      set(el, `translate3d(${mx * -8}px, ${(1 - i) * 60 - o * 70 + my * -6}px, 0)`, i * (1 - o));
    };

    const render = (time: number) => {
      const t = time / 1000;

      // Curtain: closed → open → half closed for the reveal. Values are vw left on screen.
      const opened = inOut(seg(p, 0.07, 0.25)), back2 = inOut(seg(p, 0.83, 0.91));
      const edge = phone ? 5 : 7;
      const left = mix(mix(50.5, edge, opened), phone ? 7 : 9, back2);
      const right = mix(mix(50.5, edge, opened), phone ? 13 : 18, back2);
      const sway = Math.sin(t * 0.7) * 0.25 + Math.sin(opened * Math.PI) * 1.5;
      k.curtainL.style.transform = `translate3d(${left - 60}vw,0,0) skewX(${sway}deg)`;
      k.curtainR.style.transform = `translate3d(${60 - right}vw,0,0) skewX(${-sway}deg)`;

      // Stage light: turmeric, then chili, then candle.
      k.gold.style.opacity = String(0.25 + 0.75 * seg(p, 0.12, 0.3) * (1 - seg(p, 0.42, 0.56)) + 0.6 * seg(p, 0.64, 0.72));
      k.red.style.opacity = String(seg(p, 0.4, 0.58) * (1 - seg(p, 0.64, 0.76)));

      // Title
      const leave = inn(seg(p, 0.03, 0.13));
      set(k.title, `translate3d(${mx * -10}px, ${my * -8}px, 0) scale(${1 + leave * 0.5})`, 1 - leave);
      set(k.hint, "none", 1 - seg(p, 0.005, 0.035));
      set(k.skip, "none", 1 - seg(p, 0.8, 0.84));

      act(k.home, p, 0.17, 0.215, 0.3, 0.35);
      act(k.tulum, p, 0.36, 0.405, 0.48, 0.53);
      const blast = out(seg(p, 0.605, 0.65));
      const g = out(seg(p, 0.53, 0.57));
      set(k.grind, `translate3d(0, ${(1 - g) * 60}px, 0) scale(${1 + blast * 0.9})`, g * (1 - blast));
      act(k.open, p, 0.69, 0.73, 0.81, 0.845);
      act(k.king, p, 0.9, 0.94);

      // Spices: the camera flies through them, near and far ones out of focus.
      const cam = 3.15 * seg(p, 0, 0.57);
      const implode = inn(seg(p, 0.555, 0.615)), settle = out(seg(p, 0.615, 0.74));
      const thin = seg(p, 0.84, 0.92);
      spices.forEach((el, i) => {
        const s = SPICES[i];
        const spread = phone ? 0.8 : 1;
        const drift = Math.sin(t * 0.5 + i * 1.7);
        let x: number, y: number, scale: number, rot: number, alpha: number, blur: number, d: number;

        if (s.end && p > 0.615) {
          d = 1.2;
          x = s.end[0] * (vw / 100) * settle * (phone ? 1.08 : 1);
          y = s.end[1] * (vh / 100) * settle;
          scale = s.end[2] * settle * (phone ? 0.85 : 1);
          rot = s.rot + 200 * settle + p * 80;
          alpha = seg(settle, 0.05, 0.3) * (1 - thin * 0.45);
          blur = 0.15;
        } else {
          d = s.z - cam;
          if (d < 0.3) return set(el, "none", 0);
          const f = 1 / d;
          x = s.x * f * vmin * spread;
          y = s.y * f * vmin * (phone ? 1.9 : 1);
          scale = f;
          rot = s.rot + cam * (i % 2 ? 26 : -22);
          alpha = seg(d, 4.6, 3.2) * seg(d, 0.3, 0.45);
          blur = Math.max(seg(d, 0.85, 0.55), seg(d, 2.2, 3.4) * 0.85);
          if (s.end) {
            x *= 1 - implode; y *= 1 - implode;
            scale *= 1 - implode * 0.8;
            rot += implode * 260;
          }
        }
        const near = Math.min(2.2, 1 / d);
        x += tx0(near); y += ty0(near) + drift * 1.1 * vmin * near;
        set(el, `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(rot + drift * 4).toFixed(2)}deg) scale(${scale.toFixed(3)})`, alpha);
        el.style.zIndex = d < 0.8 ? "9" : "7";
        (el.children[0] as HTMLElement).style.opacity = String(1 - blur);
        (el.children[1] as HTMLElement).style.opacity = String(Math.min(1, blur * 1.6));
      });

      // Powder burst
      const grow = out(seg(p, 0.6, 0.76));
      set(k.powder, `translate(-50%,-50%) scale(${mix(0.08, 1.7, grow)}) rotate(${grow * 26}deg)`, seg(p, 0.6, 0.612) * (1 - inOut(seg(p, 0.655, 0.78))));

      // Samosa: comes out of the powder, opens, gives way to the hand
      const born = out(seg(p, 0.64, 0.71)), away = inOut(seg(p, 0.835, 0.885));
      set(k.samosa, `translate(-50%,-50%) translate3d(${mx * 14}px, ${my * 10 + Math.sin(t) * 5}px, 0) scale(${mix(0.25, 1, born) * (1 - away * 0.45)}) rotate(${(1 - born) * -30}deg)`, seg(p, 0.655, 0.68) * (1 - away));
      const split = seg(p, 0.725, 0.735), apart = out(seg(p, 0.73, 0.79)) * (1 - inOut(seg(p, 0.81, 0.84)));
      k.closed.style.opacity = String(1 - split);
      k.halfL.style.opacity = k.halfR.style.opacity = split > 0 ? "1" : "0";
      k.halfL.style.transform = `translate3d(${-apart * (phone ? 6 : 13)}%,0,0) rotate(${-apart * 7}deg)`;
      k.halfR.style.transform = `translate3d(${apart * (phone ? 6 : 13)}%,0,0) rotate(${apart * 7}deg)`;

      // Finale
      const reach = out(seg(p, 0.86, 0.93));
      set(k.hand, `translate3d(${(1 - reach) * 110 + mx * 0.6}%, ${(1 - reach) * 14}%, 0)`, reach > 0 ? 1 : 0);
      const land = seg(p, 0.905, 0.95);
      set(k.crown, `translate3d(-50%, ${(back(land) - 1) * 90 * vmin}px, 0) rotate(${mix(-50, -5, out(land))}deg)`, seg(land, 0, 0.2));
    };

    // Pointer shift grows with closeness
    const tx0 = (near: number) => mx * -26 * near;
    const ty0 = (near: number) => my * -20 * near;

    const loop = (time: number) => {
      const target = clamp(-section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - vh));
      p = first ? target : p + (target - p) * 0.16;
      first = false;
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      render(time);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (visible && !reduced.matches) { measure(); frame = requestAnimationFrame(loop); }
    };
    const onMotionPref = () => {
      if (reduced.matches) {
        [...all, ...spices].forEach((el) => el.removeAttribute("style"));
      }
      first = true;
      start();
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / vw) * 2 - 1;
      ty = (e.clientY / vh) * 2 - 1;
    };

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    measure();
    io.observe(section);
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", onPointer, { passive: true });
    reduced.addEventListener("change", onMotionPref);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointer);
      reduced.removeEventListener("change", onMotionPref);
    };
  }, []);

  const lines = (l: string[]) => l.map((line) => <span key={line}>{line}</span>);

  return (
    <section id="hero" ref={root} className={css.intro}>
      <div className={css.stage} data-k="stage">
        <div className={css.backdrop} />
        <div className={`${css.glow} ${css.gold}`} data-k="gold" />
        <div className={`${css.glow} ${css.red}`} data-k="red" />

        <div className={css.powder} data-k="powder"><Layer name="powder" /></div>

        <div className={css.samosa} data-k="samosa">
          <div data-k="closed"><Layer name="samosa" /></div>
          <div data-k="halfL" className={css.half}><Layer name="samosa-left" /></div>
          <div data-k="halfR" className={css.half}><Layer name="samosa-right" /></div>
        </div>

        <div className={css.hand} data-k="hand">
          <Layer name="hand" />
          <div className={css.crown} data-k="crown"><Layer name="crown" /></div>
        </div>

        <div className={`${css.curtain} ${css.curtainL}`} data-k="curtainL" />
        <div className={`${css.curtain} ${css.curtainR}`} data-k="curtainR" />

        {SPICES.map((s, i) => (
          <div key={i} data-spice className={css.spice}>
            <img src={asset(`/intro/${s.name}.webp`)} alt="" draggable={false} style={{ width: `${s.size}vmin`, marginLeft: `${-s.size / 2}vmin` }} />
            <img src={asset(`/intro/${s.name}-soft.webp`)} alt="" draggable={false} style={{ width: `${s.size * 1.32}vmin`, marginLeft: `${-s.size * 0.66}vmin` }} />
          </div>
        ))}

        <div className={css.title} data-k="title">
          <img src={asset("/intro/logo.webp")} alt="Samosa King" className={css.logo} />
          <h1>{COPY.title[lang]}</h1>
        </div>

        <div className={`${css.act} ${css.home}`} data-k="home">
          <h2>{lines(COPY.home[lang])}</h2>
          <p>{COPY.homeP[lang]}</p>
        </div>
        <div className={`${css.act} ${css.tulum}`} data-k="tulum">
          <h2>{lines(COPY.tulum[lang])}</h2>
          <p>{COPY.tulumP[lang]}</p>
        </div>
        <div className={`${css.act} ${css.grind}`} data-k="grind">
          <h2>{lines(COPY.grind[lang])}</h2>
          <p>{COPY.grindP[lang]}</p>
        </div>
        <div className={`${css.act} ${css.open}`} data-k="open">
          <h2>{lines(COPY.open[lang])}</h2>
          <p>{COPY.openP[lang]}</p>
        </div>
        <div className={`${css.act} ${css.king}`} data-k="king">
          <h2>{lines(COPY.king[lang])}</h2>
          <div className={css.actions}>
            <button className="btn-gold" onClick={() => goTo("#lunchbox")}>{COPY.order[lang]}</button>
            <button className={css.ghost} onClick={() => goTo("#menu")}>{COPY.menu[lang]}</button>
          </div>
        </div>

        <p className={css.hint} data-k="hint">{COPY.hint[lang]}<span /></p>
        <button className={css.skip} data-k="skip" onClick={() => goTo("#story")}>{COPY.skip[lang]}</button>
      </div>
    </section>
  );
}
