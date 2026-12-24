"use client";

import { asset } from "@/lib/asset";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const EVENT_PHOTOS = [
  {
    src: asset("/Fotos Eventos/SamosaKing1.png"),
    alt: "Samosa King event table",
  },
  {
    src: asset("/Fotos Eventos/Samosa-king2.png"),
    alt: "Samosa King catering moment",
  },
  {
    src: asset("/Fotos Eventos/SamosaKing3.png"),
    alt: "Guests enjoying Samosa King",
  },
  {
    src: asset("/Fotos Eventos/Samosa King 4.png"),
    alt: "Samosa King event service",
  },
  {
    src: asset("/Fotos Eventos/SamosaKing5.png"),
    alt: "Samosa King shared table",
  },
];

export default function EventGallerySection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      id="events"
      ref={ref}
      className="relative overflow-hidden px-6 py-24 md:py-28"
      style={{ background: "#F4DFC8" }}
    >
      <div className="absolute inset-0 pattern-cream pointer-events-none opacity-40" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65 }}
          >
            <p
              style={{
                color: "rgba(61,11,14,0.45)",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.32em",
                marginBottom: 14,
                textTransform: "uppercase",
              }}
            >
              Events & catering
            </p>
            <h2
              className="font-fascinate"
              style={{
                color: "#8B1E24",
                fontSize: "clamp(38px, 6vw, 76px)",
                lineHeight: 0.98,
                textTransform: "uppercase",
              }}
            >
              From the Table
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.55, delay: 0.1 }}
            style={{
              color: "rgba(61,11,14,0.58)",
              fontSize: 15,
              lineHeight: 1.7,
              maxWidth: 390,
            }}
          >
            A small look at real gatherings, pop-ups and shared plates with Samosa King.
          </motion.p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
          {EVENT_PHOTOS.map((photo, index) => (
            <motion.figure
              key={photo.src}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: 0.08 * index }}
              className="group relative overflow-hidden"
              style={{
                borderRadius: 22,
                border: "1px solid rgba(139,30,36,0.14)",
                background: "#EDD0B0",
                boxShadow: "0 10px 30px rgba(61,11,14,0.08)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="block w-full aspect-[3/4] object-cover grayscale transition-all duration-500 ease-out group-hover:scale-[1.035] group-hover:grayscale-0 group-focus-within:grayscale-0"
                style={{ transformOrigin: "center" }}
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-45 transition-opacity duration-500 group-hover:opacity-0"
                style={{ background: "linear-gradient(to bottom, rgba(61,11,14,0.04), rgba(61,11,14,0.2))" }}
              />
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
