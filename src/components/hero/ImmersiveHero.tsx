"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CountUpText } from "./CountUpText";

export type ImmersiveScene = {
  key: string;
  src: string;
  alt: string;
  label?: string;
  note: string;
  /** Point focal du cadrage (object-position CSS). */
  focus?: string;
};

export type ImmersiveHeroProps = {
  eyebrow: string;
  title: string[];
  emphasis: string;
  description: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  stats: { value: string; unit?: string; label: string }[];
  scenes: ImmersiveScene[];
  card: { title: string; subtitle: string; cta: string; href: string; thumb?: { src: string; alt: string } };
};

const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  left: 8 + ((i * 41) % 86),
  size: 2 + ((i * 7) % 4),
  duration: 7 + ((i * 5) % 8),
  delay: -((i * 3.1) % 12),
  drift: ((i * 13) % 40) - 20,
}));

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

export function ImmersiveHero({ eyebrow, title, emphasis, description, primary, secondary, stats, scenes, card }: ImmersiveHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const scene = scenes[sceneIndex];

  // Parallaxe : la photo suit légèrement le pointeur et glisse au défilement.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    function onPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const rect = hero!.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        hero!.style.setProperty("--mx", x.toFixed(3));
        hero!.style.setProperty("--my", y.toFixed(3));
      });
    }
    function onScroll() {
      const rect = hero!.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
      hero!.style.setProperty("--sp", progress.toFixed(3));
    }
    onScroll();
    hero.addEventListener("pointermove", onPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="im-hero" id="accueil" ref={heroRef} aria-labelledby="hero-title">
      <div className="im-hero-bg" aria-hidden />

      <div className="im-hero-media">
        <div className="im-hero-parallax">
          {scenes.map((item, index) => (
            <Image
              key={item.key}
              src={item.src}
              alt={item.alt}
              fill
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              sizes="(min-width: 901px) 72vw, 100vw"
              className={`im-hero-scene ${index === sceneIndex ? "is-active" : ""}`}
              style={{ objectPosition: item.focus }}
              aria-hidden={index !== sceneIndex}
            />
          ))}
          <span className="im-hero-glow" aria-hidden />
          <span className="im-hero-sheen" aria-hidden />
        </div>
        <div className="im-hero-sparks" aria-hidden>
          {SPARKS.map((spark, index) => (
            <span
              key={index}
              style={style({
                left: `${spark.left}%`,
                width: spark.size,
                height: spark.size,
                animationDuration: `${spark.duration}s`,
                animationDelay: `${spark.delay}s`,
                "--drift": `${spark.drift}px`,
              })}
            />
          ))}
        </div>
      </div>
      <div className="im-hero-shade" aria-hidden />

      <div className="im-hero-copy">
        <p className="im-fade flex items-center gap-4 text-[0.68rem] font-semibold tracking-[0.2em] text-ice" style={style({ "--d": "0.25s" })}>
          <span className="im-dot" aria-hidden />
          {eyebrow}
        </p>

        <h1 id="hero-title" className="mt-6 text-[clamp(2.9rem,5.2vw,5.4rem)] leading-[1.03] tracking-tighter text-white">
          {title.map((line, index) => (
            <span key={line} className="im-line">
              <span className="im-line-in" style={style({ "--d": `${0.35 + index * 0.12}s` })}>
                {line}
              </span>
            </span>
          ))}
          <span className="im-line">
            <span className="im-line-in" style={style({ "--d": `${0.35 + title.length * 0.12}s` })}>
              <em className="font-display text-gold">{emphasis}</em>
            </span>
          </span>
        </h1>

        <p className="im-fade mt-7 max-w-[470px] text-[0.95rem] leading-relaxed text-ice/85" style={style({ "--d": "0.95s" })}>
          {description}
        </p>

        <div className="im-fade mt-9 flex flex-wrap items-center gap-x-6 gap-y-4" style={style({ "--d": "1.1s" })}>
          <Link
            href={primary.href}
            className="group inline-flex min-h-[54px] items-center gap-4 rounded-full bg-white py-2 pl-7 pr-2 text-sm font-semibold text-navy transition hover:bg-ice"
          >
            {primary.label}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-navy text-white transition group-hover:translate-x-0.5" aria-hidden>
              ↗
            </span>
          </Link>
          <Link href={secondary.href} className="group inline-flex items-center gap-3 text-sm text-white">
            <span className="im-ring grid h-11 w-11 place-items-center rounded-full border border-white/40 transition group-hover:border-white group-hover:bg-white/10" aria-hidden>
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            {secondary.label}
          </Link>
        </div>
      </div>

      <div className="im-hero-bottom">
        <dl className="im-fade grid grid-cols-3 gap-0" style={style({ "--d": "1.3s" })}>
          {stats.map((stat, index) => (
            <div key={stat.label} className={`pr-5 ${index > 0 ? "border-l border-white/15 pl-5" : ""}`}>
              <dt className="whitespace-nowrap text-[clamp(1.45rem,2.5vw,2.5rem)] font-medium leading-none tracking-tight text-white">
                <CountUpText text={stat.value} />
                {stat.unit ? <small className="ml-1.5 text-[0.5em] font-normal text-ice/80">{stat.unit}</small> : null}
              </dt>
              <dd className="mt-2 max-w-[150px] text-[0.68rem] leading-snug text-ice/70">{stat.label}</dd>
            </div>
          ))}
        </dl>

        <div className="im-card" style={style({ "--d": "1.45s" })}>
          {scenes.length > 1 ? (
            <div className="flex gap-2" role="group" aria-label="Choisir l'ambiance">
              {scenes.map((item, index) => (
                <button
                  key={item.key}
                  type="button"
                  className={`im-thumb ${index === sceneIndex ? "is-active" : ""}`}
                  aria-pressed={index === sceneIndex}
                  aria-label={item.label}
                  onClick={() => setSceneIndex(index)}
                >
                  <Image src={item.src} alt="" width={140} height={90} className="h-full w-full object-cover" style={{ objectPosition: item.focus }} />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#11161bcc] to-transparent px-2 pb-1.5 pt-4 text-left text-[0.58rem] font-semibold tracking-[0.06em] text-white">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          ) : null}
          <Link href={card.href} className="flex items-center gap-4">
            {scenes.length <= 1 && card.thumb ? (
              <span className="relative h-[68px] w-[68px] flex-shrink-0 overflow-hidden rounded-xl">
                <Image src={card.thumb.src} alt={card.thumb.alt} fill sizes="68px" className="object-cover" />
              </span>
            ) : null}
            <span className="min-w-0 flex-1">
              <span className="block text-[0.58rem] font-semibold tracking-[0.18em] text-gold">{card.cta}</span>
              <span className="mt-1 block text-base font-semibold leading-tight tracking-tight text-white">{card.title}</span>
              <span className="block text-xs text-ice/70">{card.subtitle}</span>
            </span>
            <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-white text-navy" aria-hidden>
              ↗
            </span>
          </Link>
          <p className="text-[0.58rem] tracking-[0.1em] text-ice/55">{scene.note}</p>
        </div>
      </div>

      <span className="im-scroll" aria-hidden />
    </section>
  );
}
