'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import * as Accordion from '@radix-ui/react-accordion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileCheck2,
  GraduationCap,
  Lock,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import {
  HERO_COPY,
  HOME_FAQ_ITEMS,
  STEPS_COPY,
  WHY_FIRSTCV_COPY,
} from '@/config/site';
import { GlassButton } from '@/components/ui/glass-button';

const WHY_ICONS = [FileCheck2, GraduationCap, Lock, Smartphone, Sparkles];

export function HomeClient() {
  const reduced = useReducedMotion();

  const reveal = (delay = 0) =>
    reduced
      ? { initial: { opacity: 1 }, whileInView: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div className="w-full overflow-x-clip">
      {/* 1. HERO */}
      <section className="hero-mesh hero-grain relative px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pt-24">
        <div
          aria-hidden="true"
          className="animate-blob-drift pointer-events-none absolute -top-24 right-[-6rem] h-[26rem] w-[26rem] rounded-full bg-[#FF5A1F]/22 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="animate-blob-drift pointer-events-none absolute -bottom-24 left-[-5rem] h-[22rem] w-[22rem] rounded-full bg-[#FFA23D]/16 blur-[100px]"
          style={{ animationDelay: '-6s' }}
        />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 lg:col-span-7">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#FF6A1A]/35 bg-[#FF6A1A]/12 px-4 py-1.5 text-xs font-semibold text-[var(--accent-text)]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {HERO_COPY.eyebrow}
            </motion.div>

            <motion.h1
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06 }}
              className="text-hero text-[var(--fg)]"
            >
              Build your{' '}
              <span className="text-gradient-orange">ATS resume</span> in just a minute
            </motion.h1>

            <motion.p
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.12 }}
              className="max-w-xl text-base leading-relaxed text-[var(--fg-muted)] sm:text-lg"
            >
              {HERO_COPY.subheadline}
            </motion.p>

            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.18 }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <Link href="/build">
                <GlassButton variant="primary" size="lg" magnetic textRoll>
                  {HERO_COPY.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </GlassButton>
              </Link>
              <Link href="/#how-it-works">
                <GlassButton variant="secondary" size="lg">
                  {HERO_COPY.secondaryCta}
                </GlassButton>
              </Link>
            </motion.div>

            <p className="text-xs font-medium text-[var(--fg-muted)]">{HERO_COPY.honestNote}</p>
          </div>

          {/* Animated floating glass resume card visual */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-md lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-[2rem] bg-gradient-to-br from-[#FF5A1F]/28 to-[#FFA23D]/18 blur-2xl"
            />
            <div className="glass-card relative space-y-5 rounded-[2rem] p-6 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF6A1A]/35 bg-[#FF6A1A]/15 px-3 py-1 text-[11px] font-bold text-[var(--accent-text)]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  100% browser-local
                </span>
                <span className="text-[11px] font-medium text-[var(--fg-muted)]">
                  PDF · DOCX · HTML
                </span>
              </div>

              <div className="space-y-2 border-b border-[var(--border)] pb-4">
                <div className="h-5 w-40 rounded-md bg-[var(--fg)]/88" />
                <div className="h-2.5 w-64 max-w-full rounded bg-[var(--fg-muted)]/40" />
              </div>

              <div className="space-y-2">
                <div className="h-2.5 w-24 rounded bg-[#FF6A1A]/75" />
                <div className="shimmer-bar h-2.5 w-full rounded" />
                <div className="shimmer-bar h-2.5 w-11/12 rounded" />
              </div>

              <div className="space-y-2">
                <div className="h-2.5 w-20 rounded bg-[#FF6A1A]/75" />
                <div className="h-3 w-3/4 rounded bg-[var(--fg)]/55" />
                <div className="shimmer-bar h-2.5 w-full rounded" />
                <div className="shimmer-bar h-2.5 w-4/5 rounded" />
              </div>

              <div className="space-y-2">
                <div className="h-2.5 w-28 rounded bg-[#FF6A1A]/75" />
                <div className="h-3 w-2/3 rounded bg-[var(--fg)]/55" />
                <div className="shimmer-bar h-2.5 w-full rounded" />
                <div className="shimmer-bar h-2.5 w-5/6 rounded" />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {['No sign-in', 'Zero API keys', 'MIT Open Source'].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-[var(--border)] bg-black/10 px-2.5 py-1 text-[11px] font-medium text-[var(--fg-muted)]"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. 1-2-3 STEPS */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <motion.div {...reveal()} className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            How it works
          </p>
          <h2 className="text-section mt-2 text-[var(--fg)]">Three calm steps to ready-to-send</h2>
        </motion.div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS_COPY.map((step, i) => (
            <motion.div
              key={step.number}
              {...reveal(i * 0.08)}
              className="glass-card squircle flex flex-col gap-4 p-6"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5A1F] to-[#FFA23D] text-lg font-extrabold text-[#0B0B0F]">
                {step.number}
              </span>
              <h3 className="text-lg font-bold text-[var(--fg)]">{step.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. WHY FIRSTCV */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...reveal()} className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            Why FirstCV
          </p>
          <h2 className="text-section mt-2 text-[var(--fg)]">
            Private, instant, and completely open source
          </h2>
        </motion.div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_FIRSTCV_COPY.map((item, idx) => {
            const Icon = WHY_ICONS[idx] ?? Sparkles;
            return (
              <motion.div
                key={item.title}
                {...reveal(idx * 0.05)}
                className="glass-card squircle space-y-3 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF6A1A]/15 text-[var(--accent-text)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold text-[var(--fg)]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--fg-muted)]">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 4. OPEN SOURCE BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          {...reveal()}
          className="glass-card relative overflow-hidden rounded-[2rem] p-8 sm:p-10"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#FF6A1A]/20 blur-[80px]"
          />
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <span className="inline-flex items-center rounded-full bg-[#FF6A1A]/15 px-3 py-1 text-xs font-bold text-[var(--accent-text)]">
                MIT Open Source
              </span>
              <h2 className="text-section text-[var(--fg)]">
                Free forever. No sign-in. No API keys.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
                Every template, formatting check, and export runs directly in your browser using
                local storage. Clone it, customize it, or self-host it with zero environment
                variables required.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link href="/build">
                <GlassButton variant="primary" size="lg">
                  Create Resume
                </GlassButton>
              </Link>
              <Link href="/dashboard">
                <GlassButton variant="secondary" size="lg">
                  My Resumes
                </GlassButton>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5. FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.div {...reveal()} className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            FAQ
          </p>
          <h2 className="text-section mt-2 text-[var(--fg)]">Honest answers</h2>
        </motion.div>

        <Accordion.Root type="single" collapsible className="mt-8 space-y-3">
          {HOME_FAQ_ITEMS.map((item, idx) => (
            <Accordion.Item
              key={item.question}
              value={`faq-${idx}`}
              className="glass-card overflow-hidden rounded-2xl"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[var(--fg)] sm:text-base">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                  />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="px-5 pb-5 text-sm leading-relaxed text-[var(--fg-muted)]">
                {item.answer}
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </section>

      {/* 6. FINAL CTA BAND */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
        <motion.div
          {...reveal()}
          className="hero-mesh hero-grain rounded-[2rem] border border-[var(--border)] px-6 py-14 text-center sm:px-12"
        >
          <h2 className="text-section relative z-10 text-[var(--fg)]">
            Ready to build your clean ATS resume?
          </h2>
          <p className="relative z-10 mx-auto mt-3 max-w-lg text-sm text-[var(--fg-muted)] sm:text-base">
            No account, no password, no waiting. Answer 7 quick steps and export PDF, DOCX, or
            HTML immediately.
          </p>
          <div className="relative z-10 mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/build">
              <GlassButton variant="primary" size="lg" magnetic>
                Create Resume
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </GlassButton>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
