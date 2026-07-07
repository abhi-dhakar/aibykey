// src/app/page.js

"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useMotionValue,
  useSpring,
  AnimatePresence,
} from "framer-motion";
import { isSettingsConfigured } from "@/lib/storage";

/* ═══════════════════════════════════════════════════════════════════════════════
   ANIMATION VARIANTS
═══════════════════════════════════════════════════════════════════════════════ */

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: i * 0.08,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

/* ═══════════════════════════════════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════════════════════════════════ */

export default function HomePage() {
  const [configured, setConfigured] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setConfigured(isSettingsConfigured());
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ background: "var(--bg-primary)" }}
    >
      <HeroSection configured={configured} />
      <ProviderStrip />
      <FeaturesSection />
      <ChatPreviewSection />
      <PrivacyQuoteSection />
      <StepsSection />
      <FinalCTA configured={configured} />
      <Footer />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   HERO SECTION — Animated Orbs + Magnetic Button
═══════════════════════════════════════════════════════════════════════════════ */

function HeroSection({ configured }) {
  const heroRef = useRef(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { damping: 25, stiffness: 200 };
  const spotX = useSpring(mouseX, springConfig);
  const spotY = useSpring(mouseY, springConfig);

  function handleMouseMove(e) {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  }

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex flex-col items-center justify-center px-6 py-6 overflow-hidden"
    >
      {/* ─── Animated Background Orbs ─── */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
      >
        <motion.div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 600,
            height: 600,
            left: "10%",
            top: "10%",
            background:
              "radial-gradient(circle, rgba(124,58,237,0.3), transparent 60%)",
          }}
          animate={{
            x: [0, 100, -50, 0],
            y: [0, -80, 60, 0],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 500,
            height: 500,
            right: "5%",
            top: "20%",
            background:
              "radial-gradient(circle, rgba(59,130,246,0.25), transparent 60%)",
          }}
          animate={{
            x: [0, -80, 120, 0],
            y: [0, 100, -60, 0],
            scale: [1, 0.8, 1.1, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute rounded-full blur-3xl"
          style={{
            width: 400,
            height: 400,
            left: "30%",
            bottom: "10%",
            background:
              "radial-gradient(circle, rgba(139,92,246,0.2), transparent 60%)",
          }}
          animate={{
            x: [0, 150, -80, 0],
            y: [0, -60, 80, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

      {/* ─── Mouse Spotlight ─── */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at ${spotX.get() * 100}% ${spotY.get() * 100}%, rgba(124, 58, 237, 0.08), transparent 40%)`,
        }}
      />

      {/* ─── Grid Pattern ─── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
        }}
      />

      {/* ─── Hero Content ─── */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-4xl mx-auto text-center"
      >
        {/* Badge */}
        <motion.div variants={fadeUp} custom={0}>
          <div
            className="badge-glass inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-8 border backdrop-blur-md"
            style={{
              borderColor: "var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            <motion.span
              className="relative flex h-2 w-2"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </motion.span>
            Bring your own API — 100% private
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          custom={1}
          className="display-text text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-semibold mb-6 leading-[1.05]"
          style={{ color: "var(--text-primary)" }}
        >
          Chat with{" "}
          <motion.span
            className="font-serif italic font-normal inline-block"
            style={{ color: "var(--accent-light)" }}
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            any
          </motion.span>{" "}
          AI model,
          <br />
          in{" "}
          <motion.span
            className="font-serif italic font-normal inline-block"
            style={{ color: "var(--accent-light)" }}
            animate={{ rotate: [2, -2, 2] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 3,
            }}
          >
            one
          </motion.span>{" "}
          beautiful place.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={fadeUp}
          custom={2}
          className="text-lg sm:text-xl leading-relaxed mb-10 max-w-2xl mx-auto"
          style={{ color: "var(--text-secondary)" }}
        >
          A clean, private chat interface for OpenAI, Groq, DeepSeek, Claude,
          and any OpenAI-compatible provider.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={fadeUp}
          custom={3}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-8"
        >
          <MagneticButton>
            <Link
              href="/chat"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-medium text-sm inline-flex items-center justify-center gap-2 transition-all group"
              style={{
                background: "var(--text-primary)",
                color: "var(--bg-primary)",
              }}
            >
              {configured ? "Continue chatting" : "Start chatting"}
              <motion.span
                className="inline-flex"
                initial={{ x: 0 }}
                whileHover={{ x: 4 }}
              >
                <ArrowRightIcon size={14} />
              </motion.span>
            </Link>
          </MagneticButton>

          <MagneticButton>
            <Link
              href="/settings"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl font-medium text-sm inline-flex items-center justify-center gap-2 border transition-all backdrop-blur-md"
              style={{
                background: "rgba(30, 30, 30, 0.4)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
              }}
            >
              View settings
            </Link>
          </MagneticButton>
        </motion.div>

        {/* Sub hint */}
        <motion.p
          variants={fadeUp}
          custom={4}
          className="text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          Free forever · No signup required · Open source
        </motion.p>
      </motion.div>

      {/* ─── Scroll Indicator ─── */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <span
          className="text-[10px] uppercase tracking-widest font-medium"
          style={{ color: "var(--text-muted)" }}
        >
          Scroll
        </span>
        <motion.div
          className="w-5 h-8 rounded-full border flex items-start justify-center pt-1.5"
          style={{ borderColor: "var(--border-color)" }}
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.div
            className="w-1 h-1.5 rounded-full"
            style={{ background: "var(--accent-primary)" }}
            animate={{ y: [0, 8, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   MAGNETIC BUTTON WRAPPER
═══════════════════════════════════════════════════════════════════════════════ */

function MagneticButton({ children }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { damping: 15, stiffness: 200 });
  const springY = useSpring(y, { damping: 15, stiffness: 200 });

  function handleMouseMove(e) {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * 0.15);
    y.set((e.clientY - centerY) * 0.15);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className="inline-block"
    >
      {children}
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   PROVIDER STRIP — Infinite Scrolling Marquee
═══════════════════════════════════════════════════════════════════════════════ */

function ProviderStrip() {
  const providers = [
    "OpenAI",
    "Groq",
    "DeepSeek",
    "OpenRouter",
    "Together AI",
    "Ollama",
    "Mistral",
    "Anthropic",
  ];
  const duplicated = [...providers, ...providers, ...providers];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="border-y py-10 overflow-hidden relative"
      style={{ borderColor: "var(--border-color)" }}
    >
      <p
        className="text-center text-xs uppercase tracking-widest font-medium mb-6"
        style={{ color: "var(--text-muted)" }}
      >
        Compatible with
      </p>

      {/* Left/right fade */}
      <div
        className="absolute left-0 top-0 bottom-0 w-32 z-10 pointer-events-none"
        style={{
          background: "linear-gradient(90deg, var(--bg-primary), transparent)",
        }}
      />
      <div
        className="absolute right-0 top-0 bottom-0 w-32 z-10 pointer-events-none"
        style={{
          background: "linear-gradient(-90deg, var(--bg-primary), transparent)",
        }}
      />

      {/* Scrolling marquee */}
      <motion.div
        className="flex gap-12 whitespace-nowrap"
        animate={{ x: [0, -50 + "%"] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      >
        {duplicated.map((name, i) => (
          <span
            key={i}
            className="text-lg sm:text-xl font-semibold flex-shrink-0"
            style={{ color: "var(--text-secondary)" }}
          >
            {name}
          </span>
        ))}
      </motion.div>
    </motion.section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   FEATURES SECTION — Cards with Hover Glow
═══════════════════════════════════════════════════════════════════════════════ */

function FeaturesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} className="px-6 py-24 sm:py-32">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl mb-16"
        >
          <h2
            className="display-text text-3xl sm:text-4xl md:text-5xl font-semibold mb-4 leading-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Everything you need.{" "}
            <span
              className="font-serif italic font-normal"
              style={{ color: "var(--text-muted)" }}
            >
              Nothing you don't.
            </span>
          </h2>
          <p
            className="text-base sm:text-lg leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Focused on what matters: fast responses, clean design, and complete
            control over your data.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function FeatureCard({ feature, index }) {
  return (
    <motion.div
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -6, transition: { duration: 0.3 } }}
      className="group relative p-6 rounded-2xl border overflow-hidden cursor-default"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border-color)",
      }}
    >
      {/* Hover glow effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background:
            "radial-gradient(400px circle at var(--x, 50%) var(--y, 50%), rgba(124,58,237,0.08), transparent 40%)",
        }}
      />

      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 relative"
        style={{
          background: "rgba(124, 58, 237, 0.1)",
          color: "var(--accent-light)",
        }}
      >
        {feature.icon}
      </div>
      <h3
        className="text-base font-semibold mb-2 relative"
        style={{ color: "var(--text-primary)" }}
      >
        {feature.title}
      </h3>
      <p
        className="text-sm leading-relaxed relative"
        style={{ color: "var(--text-secondary)" }}
      >
        {feature.desc}
      </p>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   CHAT PREVIEW SECTION — Animated Live Demo
═══════════════════════════════════════════════════════════════════════════════ */

function ChatPreviewSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [displayedText, setDisplayedText] = useState("");
  const fullText =
    "Quantum computing uses qubits that can exist in multiple states at once, thanks to superposition. This lets it explore many possibilities simultaneously.";

  useEffect(() => {
    if (!inView) return;
    let i = 0;
    const interval = setInterval(() => {
      if (i <= fullText.length) {
        setDisplayedText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 25);
    return () => clearInterval(interval);
  }, [inView]);

  return (
    <section
      ref={ref}
      className="px-6 py-24 sm:py-32 border-y relative overflow-hidden"
      style={{ borderColor: "var(--border-color)" }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] blur-3xl opacity-20 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(124,58,237,0.3), transparent 70%)",
        }}
      />

      <div className="max-w-5xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-12"
        >
          <h2
            className="display-text text-3xl sm:text-4xl md:text-5xl font-semibold mb-4 leading-tight"
            style={{ color: "var(--text-primary)" }}
          >
            See it in{" "}
            <span
              className="font-serif italic font-normal"
              style={{ color: "var(--accent-light)" }}
            >
              action
            </span>
          </h2>
          <p
            className="text-base sm:text-lg max-w-xl mx-auto"
            style={{ color: "var(--text-secondary)" }}
          >
            Real-time streaming, beautiful markdown, and a design that stays out
            of your way.
          </p>
        </motion.div>

        {/* Chat mockup */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-3xl mx-auto"
        >
          {/* Glow behind */}
          <div
            className="absolute -inset-2 rounded-2xl blur-2xl opacity-40"
            style={{
              background:
                "linear-gradient(135deg, rgba(124,58,237,0.4), rgba(59,130,246,0.3))",
            }}
          />

          <div
            className="relative rounded-2xl border overflow-hidden backdrop-blur-md"
            style={{
              background: "var(--bg-card)",
              borderColor: "var(--border-color)",
              boxShadow: "0 25px 60px -12px rgba(0,0,0,0.5)",
            }}
          >
            {/* Browser chrome */}
            <div
              className="flex items-center gap-2 px-4 py-3 border-b"
              style={{
                borderColor: "var(--border-color)",
                background: "var(--bg-secondary)",
              }}
            >
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              </div>
              <div className="flex-1 text-center">
                <div
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-mono"
                  style={{
                    background: "var(--bg-primary)",
                    color: "var(--text-muted)",
                  }}
                >
                  <LockIcon size={9} />
                  universal-ai-chat.app
                </div>
              </div>
            </div>

            {/* Chat body */}
            <div className="p-6 sm:p-8 space-y-6 min-h-[400px]">
              {/* User message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.6 }}
                className="flex justify-end"
              >
                <div
                  className="px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm text-white max-w-[80%]"
                  style={{ background: "var(--accent-primary)" }}
                >
                  Explain quantum computing simply
                </div>
              </motion.div>

              {/* AI response */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 1 }}
                className="space-y-2"
              >
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-7 h-7 rounded-full gradient-btn flex items-center justify-center">
                    <BotIcon size={14} />
                  </div>
                  <span
                    className="font-mono font-medium"
                    style={{ color: "var(--text-primary)" }}
                  >
                    gpt-4o
                  </span>
                  {displayedText.length < fullText.length && (
                    <span
                      className="flex items-center gap-1 text-[10px]"
                      style={{ color: "var(--accent-light)" }}
                    >
                      <span className="w-1 h-1 rounded-full bg-current animate-pulse" />
                      thinking
                    </span>
                  )}
                </div>
                <div
                  className="px-4 py-3 rounded-2xl border text-sm leading-relaxed"
                  style={{
                    background: "var(--bg-secondary)",
                    borderColor:
                      displayedText.length < fullText.length
                        ? "var(--accent-primary)"
                        : "var(--border-color)",
                    color: "var(--text-primary)",
                    transition: "border-color 0.3s",
                  }}
                >
                  {displayedText}
                  {displayedText.length < fullText.length && (
                    <span
                      className="inline-block w-[3px] h-[1em] ml-0.5 align-middle animate-pulse"
                      style={{ background: "var(--accent-primary)" }}
                    />
                  )}
                </div>
              </motion.div>

              {/* Input area mockup */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: 2 }}
                className="flex items-center gap-2 pt-4"
              >
                <div
                  className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm"
                  style={{
                    background: "var(--bg-secondary)",
                    borderColor: "var(--border-color)",
                    color: "var(--text-muted)",
                  }}
                >
                  <PaperclipIcon size={14} />
                  <span>Ask a follow-up...</span>
                </div>
                <div className="w-9 h-9 rounded-xl gradient-btn flex items-center justify-center">
                  <SendIcon size={13} />
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   PRIVACY QUOTE
═══════════════════════════════════════════════════════════════════════════════ */

function PrivacyQuoteSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <section ref={ref} className="px-6 py-24 sm:py-32 relative overflow-hidden">
      <motion.div
        style={{ opacity, y }}
        className="max-w-3xl mx-auto text-center"
      >
        <p
          className="font-serif text-3xl sm:text-4xl md:text-5xl leading-relaxed mb-8"
          style={{ color: "var(--text-primary)" }}
        >
          "Your keys, your data, your rules.{" "}
          <em style={{ color: "var(--accent-light)" }}>
            We never see any of it.
          </em>
          "
        </p>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs backdrop-blur-md"
          style={{
            background: "rgba(34, 197, 94, 0.08)",
            borderColor: "rgba(34, 197, 94, 0.3)",
            color: "#22c55e",
          }}
        >
          <ShieldIcon size={12} />
          <span>Everything runs in your browser</span>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   STEPS SECTION
═══════════════════════════════════════════════════════════════════════════════ */

function StepsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section
      ref={ref}
      className="px-6 py-24 sm:py-32 border-t"
      style={{ borderColor: "var(--border-color)" }}
    >
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="mb-16 text-center"
        >
          <h2
            className="display-text text-3xl sm:text-4xl md:text-5xl font-semibold mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            Get started in{" "}
            <span
              className="font-serif italic font-normal"
              style={{ color: "var(--accent-light)" }}
            >
              seconds
            </span>
          </h2>
          <p
            className="text-base sm:text-lg"
            style={{ color: "var(--text-secondary)" }}
          >
            No signup. No credit card. Just three simple steps.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="space-y-1"
        >
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              variants={fadeUp}
              custom={i}
              whileHover={{ x: 8, transition: { duration: 0.3 } }}
              className="flex items-start gap-6 py-6 border-b last:border-0 cursor-default"
              style={{ borderColor: "var(--border-color)" }}
            >
              <div
                className="font-serif text-4xl sm:text-5xl font-normal leading-none flex-shrink-0 w-14"
                style={{ color: "var(--text-muted)" }}
              >
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="flex-1 pt-1">
                <h3
                  className="text-lg sm:text-xl font-semibold mb-1"
                  style={{ color: "var(--text-primary)" }}
                >
                  {step.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {step.desc}
                </p>
              </div>
              <div
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: "var(--accent-light)" }}
              >
                <ArrowRightIcon size={20} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   FINAL CTA
═══════════════════════════════════════════════════════════════════════════════ */

function FinalCTA({ configured }) {
  return (
    <section
      className="px-6 py-24 sm:py-32 border-t relative overflow-hidden"
      style={{ borderColor: "var(--border-color)" }}
    >
      {/* Ambient orbs */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] blur-3xl opacity-30 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(124,58,237,0.4), transparent 70%)",
        }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl mx-auto text-center relative z-10"
      >
        <h2
          className="display-text text-4xl sm:text-6xl font-semibold mb-6 leading-tight"
          style={{ color: "var(--text-primary)" }}
        >
          Ready to{" "}
          <span
            className="font-serif italic font-normal"
            style={{ color: "var(--accent-light)" }}
          >
            begin?
          </span>
        </h2>
        <p
          className="text-base sm:text-xl mb-10"
          style={{ color: "var(--text-secondary)" }}
        >
          Setup takes less than a minute.
        </p>

        <MagneticButton>
          <Link
            href={configured ? "/chat" : "/settings"}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-medium text-base transition-all group"
            style={{
              background: "var(--text-primary)",
              color: "var(--bg-primary)",
            }}
          >
            {configured ? "Open chat" : "Get started"}
            <motion.span
              initial={{ x: 0 }}
              whileHover={{ x: 4 }}
              className="inline-flex"
            >
              <ArrowRightIcon size={16} />
            </motion.span>
          </Link>
        </MagneticButton>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════════════════════════════════════════ */

function Footer() {
  return (
    <footer
      className="border-t px-6 py-10"
      style={{ borderColor: "var(--border-color)" }}
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex items-center gap-2"
        >
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center"
            style={{ background: "var(--accent-primary)" }}
          >
            <span className="text-white font-bold text-[10px]">AI</span>
          </div>
          <span
            className="text-sm font-medium"
            style={{ color: "var(--text-primary)" }}
          >
            Universal AI
          </span>
        </motion.div>

        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          © 2025 Universal AI Chat · Open source
        </p>

        <div className="flex items-center gap-5">
          <Link
            href="/chat"
            className="text-xs transition-colors hover:opacity-70"
            style={{ color: "var(--text-secondary)" }}
          >
            Chat
          </Link>
          <Link
            href="/settings"
            className="text-xs transition-colors hover:opacity-70"
            style={{ color: "var(--text-secondary)" }}
          >
            Settings
          </Link>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════════════════════ */

const FEATURES = [
  {
    icon: <KeyIcon size={18} />,
    title: "Bring your own API",
    desc: "Use your own keys from any OpenAI-compatible provider. No middleman.",
  },
  {
    icon: <BoltIcon size={18} />,
    title: "Streaming responses",
    desc: "Real-time token streaming for a fast, ChatGPT-like experience.",
  },
  {
    icon: <CodeIcon size={18} />,
    title: "Markdown & code",
    desc: "Full syntax highlighting, tables, and one-click code copying.",
  },
  {
    icon: <ImageIcon size={18} />,
    title: "File attachments",
    desc: "Upload images, PDFs, and text files. Drag, drop, or paste in.",
  },
  {
    icon: <ShieldIcon size={18} />,
    title: "Local & private",
    desc: "Everything stays in your browser. No accounts, no tracking.",
  },
  {
    icon: <SlidersIcon size={18} />,
    title: "Advanced controls",
    desc: "Temperature, system prompts, model switching, and more.",
  },
];

const STEPS = [
  {
    title: "Add your API key",
    desc: "Head to Settings and paste your API URL, key, and preferred model.",
  },
  {
    title: "Start a conversation",
    desc: "Open the chat and send your first message. Responses stream in real-time.",
  },
  {
    title: "Customize as you go",
    desc: "Switch models, adjust temperature, or set a custom system prompt.",
  },
];

/* ═══════════════════════════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════════════════════════ */

function ArrowRightIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function KeyIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
    </svg>
  );
}

function BoltIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function CodeIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function ImageIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function ShieldIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function SlidersIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
  );
}

function LockIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function BotIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="10" rx="2" />
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v4" />
      <line x1="8" y1="16" x2="8" y2="16" />
      <line x1="16" y1="16" x2="16" y2="16" />
    </svg>
  );
}

function PaperclipIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function SendIcon({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
