"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import { asset } from "@/lib/asset";
import css from "./StorytellingSection.module.css";

// Same order as t.story.photos
const PHOTOS = ["chai", "paneer-bowl", "hand-samosa"].map((n) => asset(`/Fotos Samosas/Story/${n}.webp`));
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
  const [touched, setTouched] = useState(false);
  const [turns, setTurns] = useState(0);

  const show = (i: number) => setPile((s) => (i === s.active ? s : { active: i, prev: s.active }));
  const pick = (i: number) => { setTouched(true); show(i); };
  const next = () => pick((active + 1) % COUNT);

  // Shuffles through once by itself, then rests. Any interaction stops it.
  useEffect(() => {
    if (!seen || touched || still || turns >= COUNT) return;
    const id = setTimeout(() => {
      setPile((s) => ({ active: (s.active + 1) % COUNT, prev: s.active }));
      setTurns((n) => n + 1);
    }, 3200);
    return () => clearTimeout(id);
  }, [seen, touched, still, turns]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: still ? 0 : 0.9, delay: still ? 0 : delay, ease: EASE },
  });

  return (
    <section id="story" className={css.story}>
      <div className="absolute inset-0 pattern-cream pointer-events-none opacity-50" />

      <div className={css.inner}>
        <div className={css.words}>
          <motion.h2 {...rise(0)}>
            {t.story.heading[lang].map((line) => <span key={line}>{line}</span>)}
          </motion.h2>
          <motion.p className={css.body} {...rise(0.12)}>{t.story.body[lang]}</motion.p>
          {/* The punchline: the brand's own lettering, revealed as if written */}
          <motion.div className={css.answer} initial="hidden" whileInView="written" viewport={{ once: true, amount: 0.4 }}>
            <motion.img
              src={asset("/Fotos Samosas/Branding/Empanadas-de-la-india-(rojo).png")}
              alt="Empanadas de la India"
              width={3092}
              height={634}
              variants={{ hidden: { clipPath: "inset(-20% 100% -20% 0%)" }, written: { clipPath: "inset(-20% 0% -20% 0%)" } }}
              transition={{ duration: still ? 0 : 1.6, delay: still ? 0 : 0.7, ease: "easeInOut" }}
            />
          </motion.div>
          <motion.p className={css.facts} {...rise(0.3)}>{t.story.facts[lang]}</motion.p>
        </div>

        <div className={css.table} onPointerEnter={(e) => e.pointerType === "mouse" && setTouched(true)}>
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
                    drag={place === 0 ? "x" : false}
                    dragSnapToOrigin
                    dragElastic={0.7}
                    whileDrag={{ rotate: 3, scale: 1.02 }}
                    onDragStart={() => setTouched(true)}
                    onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70) next(); }}
                    onTap={() => (place === 0 ? next() : pick(i))}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={place === 0 ? t.story.photos[i].alt[lang] : ""} width={1254} height={1254} draggable={false} />
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          <div className={css.picker} role="group" aria-label={t.story.pick[lang]}>
            {t.story.photos.map((photo, i) => (
              <button key={photo.name.es} aria-pressed={i === active} onClick={() => pick(i)}>
                {photo.name[lang]}
                {i === active && <motion.span layoutId="story-thread" className={css.thread} transition={{ duration: still ? 0 : 0.5, ease: EASE }} />}
              </button>
            ))}
          </div>
          <div className={css.line}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${active}-${lang}`}
                initial={{ opacity: 0, y: still ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: still ? 0 : -8 }}
                transition={{ duration: 0.22 }}
              >
                {t.story.photos[active].line[lang]}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
