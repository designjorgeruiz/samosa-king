"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { asset } from "@/lib/asset";
import css from "./StorytellingSection.module.css";

// Same order as t.story.tales
const PHOTOS = ["hand-samosa", "chai", "paneer-bowl"].map((n) => asset(`/Fotos Samosas/Story/${n}.webp`));
const COUNT = PHOTOS.length;
const EASE = [0.23, 1, 0.32, 1] as const;

/** Resting place in the pile: front, right behind, left behind. */
const PILE = [
  { x: "0%",   y: "0%", rotate: -2,  scale: 1 },
  { x: "13%",  y: "2%", rotate: 8,   scale: 0.93 },
  { x: "-13%", y: "4%", rotate: -11, scale: 0.89 },
];

export default function StorytellingSection() {
  const { lang, t } = useLanguage();
  const still = useReducedMotion();
  const pileRef = useRef<HTMLDivElement>(null);
  const seen = useInView(pileRef, { once: true, amount: 0.4 });
  const [{ active, prev }, setPile] = useState({ active: 0, prev: 0 });
  const wordsRef = useRef<HTMLDivElement>(null);
  const reading = useInView(wordsRef, { once: true, amount: 0.35 });

  const show = (i: number) => setPile((s) => (i === s.active ? s : { active: i, prev: s.active }));
  const next = () => show((active + 1) % COUNT);

  // Stories change by themselves until someone picks one. The filling line under
  // the active name is the timer; it waits while the text is hovered or off screen.
  const onScreen = useInView(pileRef, { amount: 0.4 });
  const [picked, setPicked] = useState(false);
  const [hovered, setHovered] = useState(false);
  const pick = (i: number) => { setPicked(true); show(i); };
  const auto = !picked && !still;

  return (
    <section id="story" className={css.story}>
      <div className="absolute inset-0 pattern-cream pointer-events-none opacity-50" />

      <div className={css.inner}>
        <motion.div
          ref={wordsRef}
          className={css.words}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          initial={{ opacity: 0, y: 28 }}
          animate={reading ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: still ? 0 : 0.9, ease: EASE }}
        >
          {/* All stories share one grid cell, so the layout never jumps between them */}
          <div className={css.tales}>
            {t.story.tales.map((tale, i) => {
              const on = i === active;
              return (
                <motion.div
                  key={tale.name.es}
                  initial={false}
                  animate={on
                    ? { opacity: 1, y: 0, visibility: "visible" }
                    : { opacity: 0, y: still ? 0 : -14, transitionEnd: { visibility: "hidden", y: still ? 0 : 22 } }}
                  transition={{ duration: still ? 0 : on ? 0.6 : 0.22, delay: on && !still ? 0.22 : 0, ease: EASE, visibility: { duration: 0 } }}
                >
                  <h2>{tale.heading[lang].map((line) => <span key={line}>{line}</span>)}</h2>
                  <p className={css.body}>{tale.body[lang]}</p>
                  {tale.close ? (
                    <p className={css.close}>{tale.close[lang]}</p>
                  ) : (
                    // The brand's own lettering, revealed as if written
                    <motion.img
                      className={css.answer}
                      src={asset("/Fotos Samosas/Branding/Empanadas-de-la-india-(rojo).png")}
                      alt="Empanadas de la India"
                      width={3092}
                      height={634}
                      initial={{ clipPath: "inset(-20% 100% -20% 0%)" }}
                      animate={{ clipPath: on && reading ? "inset(-20% 0% -20% 0%)" : "inset(-20% 100% -20% 0%)" }}
                      transition={{ duration: still || !on ? 0 : 1.5, delay: still ? 0 : on ? 0.6 : 0.25, ease: "easeInOut" }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
          <p className={css.facts}>{t.story.facts[lang]}</p>
        </motion.div>

        <div className={css.table}>
          <div ref={pileRef} className={css.pile}>
            {PHOTOS.map((src, i) => {
              const place = (i - active + COUNT) % COUNT;
              const rest = PILE[place];
              const leaving = i === prev && i !== active;
              return (
                <motion.div
                  key={src}
                  className={css.card}
                  initial={{ x: "0%", y: "12%", rotate: 0, scale: 0.9, opacity: 0, zIndex: COUNT - place }}
                  animate={seen ? {
                    ...rest,
                    // The photo that was on top slides out to the right, away from the text, then tucks in behind
                    ...(leaving && !still ? { x: ["0%", "48%", rest.x], rotate: [-2, 12, rest.rotate] } : {}),
                    opacity: 1,
                    zIndex: COUNT - place,
                  } : undefined}
                  transition={{
                    duration: still ? 0 : leaving ? 0.85 : 0.75,
                    ease: leaving ? "easeInOut" : EASE,
                    opacity: { duration: still ? 0 : 0.2 },
                    zIndex: { duration: 0, delay: leaving && !still ? 0.4 : 0 },
                  }}
                >
                  <motion.div
                    className={css.print}
                    tabIndex={-1} // the named buttons below are the keyboard controls
                    drag={place === 0 ? "x" : false}
                    dragSnapToOrigin
                    dragElastic={0.7}
                    whileDrag={{ rotate: 3, scale: 1.02 }}
                    onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70) pick((active + 1) % COUNT); }}
                    onTap={() => pick(place === 0 ? (active + 1) % COUNT : i)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={place === 0 ? t.story.tales[i].alt[lang] : ""} width={1254} height={1254} draggable={false} />
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          <div className={css.picker} role="group" aria-label={t.story.pick[lang]}>
            {t.story.tales.map((tale, i) => (
              <button key={tale.name.es} aria-pressed={i === active} onClick={() => pick(i)}>
                {tale.name[lang]}
                {i === active && (
                  <span
                    className={auto ? `${css.thread} ${css.timer}` : css.thread}
                    style={auto ? { animationPlayState: onScreen && !hovered ? "running" : "paused" } : undefined}
                    onAnimationEnd={next}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
