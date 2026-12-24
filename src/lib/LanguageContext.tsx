"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type Lang = "es" | "en";

const translations = {
  nav: {
    menu:    { es: "Menú",     en: "Menu" },
    story:   { es: "Historia", en: "Story" },
    lunchbox:{ es: "Lunchbox", en: "Lunchbox" },
    chutneys:{ es: "Chutneys", en: "Chutneys" },
    order:   { es: "Ordenar",  en: "Order" },
  },
  story: {
    facts: { es: "Seis sabores, frescos cada día. En Tulum desde 2020.", en: "Six flavors, fresh every day. In Tulum since 2020." },
    pick:  { es: "Elige una historia", en: "Choose a story" },
    // `close` is the last line. The samosa has none: it ends on the brand lettering.
    tales: [
      {
        name:    { es: "La samosa", en: "The samosa" },
        alt:     { es: "Una mano presentando una samosa", en: "A hand presenting a samosa" },
        heading: { es: ["Mamá dice", "samosa.", "Tulum dice", "empanada."], en: ["Mom says", "samosa.", "Tulum says", "empanada."] },
        body:    { es: "En Mom's Kitchen el comino cantaba en el aceite y siempre había un plato de más. Nos trajimos esos sabores a Tulum y los hicimos menú. Cuando nos preguntaron qué era una samosa, dimos la respuesta más corta:", en: "In Mom's Kitchen the cumin sang in the oil and there was always one extra plate. We brought those flavors to Tulum and made them a menu. When people asked what a samosa was, we gave the shortest answer:" },
        close:   null,
      },
      {
        name:    { es: "El chai", en: "The chai" },
        alt:     { es: "Chai caliente en vaso Samosa King", en: "Hot chai in a Samosa King cup" },
        heading: { es: ["Primero", "el chai.", "Luego", "hablamos."], en: ["First,", "the chai.", "Then", "we talk."] },
        body:    { es: "En Mom's Kitchen nadie daba una noticia sin una taza en la mano. Hervía el té con leche y especias, y la cocina se iba llenando de gente. En Tulum hace calor, así que también lo servimos frío. La plática no ha cambiado.", en: "In Mom's Kitchen nobody shared news without a cup in hand. The tea simmered with milk and spices, and the kitchen slowly filled with people. Tulum runs hot, so we pour it iced too. The talk hasn't changed." },
        close:   { es: "Caliente o frío. Tú mandas.", en: "Hot or iced. You rule." },
      },
      {
        name:    { es: "Los bowls", en: "The bowls" },
        alt:     { es: "Bowl de arroz con paneer especiado", en: "Rice bowl with spiced paneer" },
        heading: { es: ["Faltó masa.", "Sobró", "sabor."], en: ["Out of dough.", "Not out of", "flavor."] },
        body:    { es: "Una tarde en Mom's Kitchen se acabó la masa y quedaba relleno. Mamá ni parpadeó: arroz blanco, el guiso encima y cebolla dorada, para que nadie extrañara el crujido. Ese remedio nos gustó tanto que se vino con nosotros a Tulum.", en: "One afternoon in Mom's Kitchen the dough ran out and there was filling to spare. Mom didn't blink: white rice, the filling on top, and golden onions so nobody would miss the crunch. We liked that fix so much, it came with us to Tulum." },
        close:   { es: "Arroz, paneer y cebolla crujiente.", en: "Rice, paneer and crispy onion." },
      },
    ],
  },
  menu: {
    label:    { es: "Hecho a mano · Cada día",                         en: "Handcrafted · Every day" },
    heading:  { es: "El Menú.",                                         en: "The Menu." },
    hint:     { es: "Pasa el cursor sobre cada samosa para ver qué lleva dentro.", en: "Hover each samosa to reveal what's inside." },
    heat:     { es: "Calor",   en: "Heat"  },
    add:      { es: "Agregar", en: "Add"   },
    full:     { es: "Ver Menú Completo", en: "View Full Menu" },
    note:     { es: "Todas las samosas preparadas al momento. Pregunta por los especiales de temporada.", en: "All samosas made fresh to order. Ask about seasonal specials." },
    items: [
      { id: "beef",    name: "Royal Beef",     tagline: { es: "La Elección del Rey",    en: "The King's Choice"   }, description: { es: "Res marinada lentamente con hierbas aromáticas envuelta en nuestra masa dorada.", en: "Slow-marinated prime beef with aromatic herbs folded into our signature golden pastry." }, filling: { es: "Res & hierbas", en: "Beef & herbs" } },
      { id: "chicken", name: "Masala Chicken", tagline: { es: "Realeza Callejera",       en: "Street Food Royalty" }, description: { es: "Pollo deshebrado en masala molido a mano con verduras frescas y especias chaat.", en: "Shredded chicken in hand-ground masala with fresh vegetables and chaat spices." }, filling: { es: "Pollo & masala", en: "Chicken & masala" } },
      { id: "veggie",  name: "Garden Veggie",  tagline: { es: "Puro & Vibrante",         en: "Pure & Vibrant"      }, description: { es: "Papa y chícharo especiado con cúrcuma y especias cálidas. La más amada.", en: "Spiced potato and green pea with turmeric and warming spices. Our most beloved." }, filling: { es: "Papa & chícharo", en: "Potato & peas" } },
      { id: "paneer",  name: "Spiced Paneer",  tagline: { es: "Favorita del Chef",       en: "Chef's Favourite"    }, description: { es: "Paneer suave en masala de tomate y cebolla con pimientos y hierbas frescas.", en: "Soft paneer in tomato-onion masala with bell peppers and fresh herbs." }, filling: { es: "Paneer & tomate", en: "Paneer & tomato" } },
      { id: "lamb",    name: "Keema Lamb",     tagline: { es: "Una Delicia Real",        en: "A Royal Delicacy"    }, description: { es: "Cordero molido con cebolla caramelizada, pasta de jengibre y especias enteras.", en: "Minced lamb with caramelized onion, ginger paste and whole spices. Rich and warming." }, filling: { es: "Cordero keema", en: "Lamb keema" } },
      { id: "sweet",   name: "Sweet Potato",   tagline: { es: "Sorprendentemente Bold",  en: "Surprisingly Bold"   }, description: { es: "Camote asado con coco, hojuelas de chile y piloncillo. Dulce se encuentra picante.", en: "Roasted sweet potato with coconut, chilli flakes and jaggery. Sweet meets heat." }, filling: { es: "Camote & coco", en: "Sweet potato & coconut" } },
    ],
  },
  lunchbox: {
    heading: { es: "Royal Lunchboxes", en: "Royal Lunchboxes" },
    note:    { es: "🥟 Mezcla cualquier sabor · 🫙 Elige tus chutneys · ☕ Chai caliente o frío", en: "🥟 Mix any samosa flavor · 🫙 Choose your chutneys · ☕ Hot or iced chai" },
    boxes: [
      { tagline: { es: "El Solo Real",  en: "The Solo Royal" }, size: { es: "Lunchbox para 1", en: "Lunchbox for 1" }, btn: { es: "Ordenar Lunchbox", en: "Order Lunchbox" } },
      { tagline: { es: "El Festín Real", en: "The Royal Feast" }, size: { es: "Lunchbox para 2", en: "Lunchbox for 2" }, btn: { es: "Ordenar Ahora — Mejor Precio", en: "Order Now — Best Deal" } },
    ],
    items: [
      { icon: "🥟", label: { es: "2 Samosas a Elegir",    en: "2 Samosas of Choice"  } },
      { icon: "🫙", label: { es: "1 Chutney a Elegir",    en: "1 Chutney of Choice"  } },
      { icon: "🥔", label: { es: "Papas Masala",          en: "Masala Chips"         } },
      { icon: "☕", label: { es: "1 Chai — Caliente o Frío", en: "1 Chai Tea — Hot or Iced" } },
    ],
    items2: [
      { icon: "🥟", label: { es: "4 Samosas a Elegir",    en: "4 Samosas of Choice"  } },
      { icon: "🫙", label: { es: "2 Chutneys a Elegir",   en: "2 Chutneys of Choice" } },
      { icon: "🥔", label: { es: "Papas Masala",          en: "Masala Chips"         } },
      { icon: "☕", label: { es: "2 Chais — Caliente o Frío", en: "2 Chai Teas — Hot or Iced" } },
    ],
  },
  chutneys: {
    label:   { es: "Hecho en casa · Cada día", en: "House-Made Daily" },
    heading: { es: "Los Chutneys",             en: "The Chutneys"     },
    hint:    { es: "Haz clic para explorar cada salsa.", en: "Click to explore each sauce." },
    heat:    { es: "Calor",    en: "Heat"       },
    texture: { es: "textura",  en: "texture"    },
    ingredients: { es: "Ingredientes", en: "Ingredients" },
  },
  footer: {
    tagline: { es: '"Empanadas de la India"', en: '"Empanadas de la India"' },
    desc:    { es: "Samosas artesanales hechas con especias reales y la calidez de la hospitalidad india.", en: "Artisan samosas made with royal spices and the warmth of Indian hospitality." },
    hours:   { es: "Horario", en: "Hours" },
    hoursVal:{ es: "Lun–Vie 11–20h · Sáb–Dom 10–21h", en: "Mon–Fri 11am–8pm · Sat–Sun 10am–9pm" },
    phone:   { es: "Teléfono", en: "Phone" },
    order:   { es: "Ordenar Online →", en: "Order Online →" },
    copy:    { es: "© 2024 The Samosa King · Hecho con amor y especias reales", en: "© 2024 The Samosa King · Made with love and royal spices" },
    links: {
      Menu:    { es: "Menú",    en: "Menu"    },
      Visit:   { es: "Visita",  en: "Visit"   },
      Connect: { es: "Conecta", en: "Connect" },
    },
  },
};

const LanguageContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: typeof translations;
}>({ lang: "es", setLang: () => {}, t: translations });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("es");
  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
