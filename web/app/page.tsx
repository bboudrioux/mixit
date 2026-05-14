"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { PwaInstallButton } from "@/components/ui/pwa-install-button";
import { useAuthStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { fadeUp, stagger, chipFloat, scaleIn } from "@/lib/animations";
import { FloatingParticles } from "@/components/ui/floating-particles";
import { MagicScanner } from "@/components/ui/magicScanner";

const CHIPS = [
  {
    label: "🍅 tomates",
    bg: "bg-red-100 dark:bg-red-950",
    text: "text-red-800 dark:text-red-300",
  },
  {
    label: "🧄 ail",
    bg: "bg-yellow-100 dark:bg-yellow-950",
    text: "text-yellow-800 dark:text-yellow-300",
  },
  {
    label: "🧅 oignon",
    bg: "bg-pink-100 dark:bg-pink-950",
    text: "text-pink-800 dark:text-pink-300",
  },
  {
    label: "🫒 huile",
    bg: "bg-sky-100 dark:bg-sky-950",
    text: "text-sky-800 dark:text-sky-300",
  },
  {
    label: "🧀 gruyère",
    bg: "bg-amber-100 dark:bg-amber-950",
    text: "text-amber-800 dark:text-amber-300",
  },
];

const FEATURES = [
  {
    icon: "🧠",
    title: "Matching intelligent",
    desc: "Score multi-critères : couverture d'ingrédients, préférences alimentaires, saisonnalité, historique.",
    bg: "bg-emerald-50 dark:bg-emerald-950",
  },
  {
    icon: "📦",
    title: "Mode Pantry",
    desc: "Inventaire avec quantités, dates de péremption et alertes push — sans Firebase ni service tiers.",
    bg: "bg-orange-50 dark:bg-orange-950",
  },
  {
    icon: "👨‍🍳",
    title: "Mode Cuisine",
    desc: "Plein écran, minuteurs multiples, Wake Lock API pour garder l'écran allumé pendant la cuisson.",
    bg: "bg-rose-50 dark:bg-rose-950",
  },
  {
    icon: "📲",
    title: "PWA Offline",
    desc: "Installable sur iOS, Android, Desktop. Fonctionne sans connexion avec les recettes sauvegardées.",
    bg: "bg-violet-50 dark:bg-violet-950",
  },
];

const RESULTS = [
  {
    emoji: "🍝",
    title: "Pâtes à la tomate",
    time: "20 min",
    difficulty: "Facile",
    score: 96,
    dim: false,
  },
  {
    emoji: "🧀",
    title: "Gratin rapide",
    time: "30 min",
    difficulty: "Facile",
    score: 88,
    dim: false,
  },
  {
    emoji: "🥘",
    title: "Ratatouille",
    time: "45 min",
    difficulty: "Moyen",
    score: 74,
    dim: true,
  },
];

export default function LandingPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) router.replace("/dashboard");
  }, [user, router]);

  if (!mounted || user) return null;

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      <MagicScanner />
      {/* NAV */}
      <nav
        className="sticky top-0 z-50 border-b"
        style={{ background: "var(--bg)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-outfit font-black text-xl tracking-tight">
              Mix<span style={{ color: "var(--green)" }}>it</span>
            </span>
            <span
              className="hidden sm:inline text-xs font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Mix it, Match it, Meal it.
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/login">
              <button className="btn-secondary py-2 px-4 text-sm">
                Connexion
              </button>
            </Link>
            <Link href="/register" className="hidden sm:block">
              <button className="btn-primary py-2 px-4 text-sm">
                Commencer
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16">
          {/* Gauche : typo + CTA */}
          <motion.div
            className="flex-[1.1] mb-12 lg:mb-0"
            initial="hidden"
            animate="visible"
            variants={stagger(0.1)}
          >
            <motion.p
              variants={fadeUp}
              className="text-xs font-black tracking-[2px] uppercase mb-4"
              style={{ color: "var(--green)" }}
            >
              L'art de cuisiner avec ce qu'on a
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="font-outfit font-black leading-[0.88] tracking-[-3px] mb-6"
              style={{ fontSize: "clamp(3rem, 8vw, 5rem)" }}
            >
              Vos
              <br />
              <span style={{ color: "var(--green)" }}>ingrédients</span>
              <br />→ vos recettes.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg leading-relaxed mb-8 max-w-lg"
              style={{ color: "var(--text-muted)" }}
            >
              Saisissez ce que vous avez. Mixit calcule les meilleures recettes
              possibles —{" "}
              <strong style={{ color: "var(--text)" }}>
                zéro dépendance externe.
              </strong>
            </motion.p>

            {/* Chips animées */}
            <motion.div variants={fadeUp} className="mb-8">
              <p
                className="text-xs font-bold tracking-wider uppercase mb-3"
                style={{ color: "var(--text-placeholder)" }}
              >
                Ce soir, j'ai…
              </p>
              <motion.div
                className="flex flex-wrap gap-2"
                initial="hidden"
                animate="visible"
                variants={stagger(0.07)}
              >
                {CHIPS.map((chip, i) => (
                  <motion.span
                    key={chip.label}
                    custom={i}
                    variants={chipFloat}
                    className={`${chip.bg} ${chip.text} px-4 py-2 rounded-full text-sm font-bold`}
                  >
                    {chip.label}
                  </motion.span>
                ))}
                <motion.span
                  custom={CHIPS.length}
                  variants={chipFloat}
                  className="px-4 py-2 rounded-full text-sm font-bold cursor-pointer hover:opacity-80 transition-opacity"
                  style={{
                    background: "var(--bg-muted)",
                    color: "var(--text-muted)",
                  }}
                >
                  + ajouter
                </motion.span>
              </motion.div>
            </motion.div>

            {/* CTAs */}
            <motion.div variants={fadeUp} className="flex flex-wrap gap-3 mb-8">
              <Link href="/register">
                <button className="btn-primary text-base px-7 py-3.5">
                  Essayer maintenant <ArrowRight size={16} className="ml-1" />
                </button>
              </Link>
              <PwaInstallButton variant="hero" />
            </motion.div>

            {/* Stats — desktop uniquement */}
            <motion.div variants={fadeUp} className="hidden lg:flex gap-8">
              {[
                ["500+", "ingrédients"],
                ["300+", "recettes"],
                ["100%", "auto-hébergé"],
              ].map(([n, l]) => (
                <div key={l}>
                  <div
                    className="font-outfit font-black text-2xl tracking-tight"
                    style={{ color: "var(--green)" }}
                  >
                    {n}
                  </div>
                  <div
                    className="text-xs font-semibold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {l}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Droite : résultats live */}
          <motion.div
            className="flex-1 flex flex-col gap-3"
            initial="hidden"
            animate="visible"
            variants={stagger(0.12)}
          >
            <motion.p
              variants={fadeUp}
              className="text-xs font-black tracking-[1.5px] uppercase mb-1"
              style={{ color: "var(--green)" }}
            >
              ✨ Résultats en temps réel
            </motion.p>

            {RESULTS.map((r, i) => (
              <motion.div
                key={r.title}
                variants={scaleIn}
                className={`rounded-2xl p-4 border transition-all ${r.dim ? "opacity-60" : ""}`}
                style={{
                  background: i === 0 ? "var(--green-bg)" : "var(--bg-subtle)",
                  borderColor:
                    i === 0 ? "var(--green-border)" : "var(--border)",
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                    style={{ background: "var(--bg-muted)" }}
                  >
                    {r.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-outfit font-black text-base tracking-tight truncate">
                      {r.title}
                    </div>
                    <div
                      className="text-xs mt-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {r.time} · {r.difficulty}
                    </div>
                    {i === 0 && (
                      <span
                        className="inline-block mt-2 text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: "var(--surface)",
                          border: "1px solid var(--green-border)",
                          color: "var(--green)",
                        }}
                      >
                        ✓ 5/5 ingrédients
                      </span>
                    )}
                  </div>
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 text-white"
                    style={{ background: "var(--green)" }}
                  >
                    {r.score}%
                  </div>
                </div>
              </motion.div>
            ))}

            <p
              className="text-center text-xs"
              style={{ color: "var(--text-placeholder)" }}
            >
              ↓ 47 autres recettes correspondantes
            </p>
          </motion.div>
        </div>
      </section>

      {/* STATS — mobile only */}
      <section
        className="z-10 relative lg:hidden border-y py-6"
        style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}
      >
        <div className="flex justify-around text-center">
          {[
            ["500+", "ingrédients"],
            ["300+", "recettes"],
            ["100%", "auto-hébergé"],
          ].map(([n, l]) => (
            <div key={l}>
              <div
                className="font-outfit font-black text-2xl tracking-tight"
                style={{ color: "var(--green)" }}
              >
                {n}
              </div>
              <div
                className="text-xs font-semibold"
                style={{ color: "var(--text-muted)" }}
              >
                {l}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="z-10 relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger(0.1)}
        >
          <motion.p
            variants={fadeUp}
            className="text-xs font-black tracking-[2px] uppercase text-center mb-3"
            style={{ color: "var(--green)" }}
          >
            Pourquoi Mixit ?
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="font-outfit font-black text-3xl sm:text-4xl text-center tracking-tight mb-12"
          >
            Tout ce qu'il vous faut,
            <br />
            <span style={{ color: "var(--green)" }}>
              rien que ce qu'il vous faut.
            </span>
          </motion.h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="rounded-2xl p-6 border"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div
                  className={`w-12 h-12 ${f.bg} rounded-xl flex items-center justify-center text-2xl mb-4`}
                >
                  {f.icon}
                </div>
                <h3 className="font-outfit font-black text-base mb-2">
                  {f.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-muted)" }}
                >
                  {f.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* INSTALL PWA */}
      <section
        className="z-10 relative py-16 px-4"
        style={{ background: "#0F172A" }}
      >
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger(0.1)}
          >
            <motion.h2
              variants={fadeUp}
              className="font-outfit font-black text-2xl sm:text-3xl text-white mb-2"
            >
              📲 Installer Mixit
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="text-sm"
              style={{ color: "#64748B" }}
            >
              Fonctionne offline · Notifications péremption · Accès rapide
              depuis l'écran d'accueil
            </motion.p>
          </motion.div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <PwaInstallButton variant="bar" />
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="relative border-t py-8 px-4"
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          <div
            className="font-outfit font-black text-lg"
            style={{ color: "var(--text)" }}
          >
            Mix<span style={{ color: "var(--green)" }}>it</span>
          </div>
          <p>
            Mix it, Match it, Meal it. — 100% auto-hébergé, zéro dépendance
            externe.
          </p>
          <div className="flex gap-4">
            <Link href="/login" className="hover:underline">
              Connexion
            </Link>
            <Link href="/register" className="hover:underline">
              Créer un compte
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
