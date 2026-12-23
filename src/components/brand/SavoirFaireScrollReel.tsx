"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CAMPAIGN_MEDIA } from "@/lib/editorialMedia";
import { useLanguage } from "@/context/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ReelSpec {
  label: string;
  value: string;
}

interface ReelChapter {
  num: string;
  eyebrow: string;
  title: string;
  body: string;
  specs: ReelSpec[];
  detail: string;
  ctaLabel: string;
  href: string;
  accentHex: string;
  image: string;
  objectPos?: string;
}

const CHAPTERS_BY_LOCALE: Record<"fr" | "en" | "ar", ReelChapter[]> = {
  fr: [
    {
      num: "01",
      eyebrow: "Cap Bon, Nabeul",
      title: "La cueillette à l'aube.",
      body: "Les fleurs d'oranger sont récoltées à la main avant le lever du soleil, lorsque leur essence est à son point le plus pur et le plus lumineux.",
      specs: [
        { label: "Origine", value: "Vergers de Nabeul" },
        { label: "Extraction", value: "Vapeur douce, cuivre" },
      ],
      detail: "Distillation lente à la vapeur douce",
      ctaLabel: "Explorer l'Onde Soyeuse",
      href: "/collections#soyeuse",
      accentHex: "#DEC694",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      objectPos: "center 36%",
    },
    {
      num: "02",
      eyebrow: "Chambre sombre",
      title: "90 jours de silence.",
      body: "Chaque extrait repose en verre obscurci à température constante jusqu'à ce que les bois, résines et agrumes fusionnent en une seule onde.",
      specs: [
        { label: "Macération", value: "90 jours minimum" },
        { label: "Concentration", value: "28% Extrait Pur" },
      ],
      detail: "Repos absolu avant mise en flacon",
      ctaLabel: "Trouver ma signature",
      href: "/discover",
      accentHex: "#C4A46A",
      image: CAMPAIGN_MEDIA.notesIngredients,
      objectPos: "center center",
    },
    {
      num: "03",
      eyebrow: "Architecture verrière",
      title: "Verre optique & laiton.",
      body: "Silhouette cylindrique élancée inspirée de la haute parfumerie parisienne : fond lourd lumineux, collerette étagée et capot magnétique noir laqué.",
      specs: [
        { label: "Flacon", value: "Verre haute densité" },
        { label: "Fermeture", value: "Capot aimanté noir" },
      ],
      detail: "Diffuseur micro-brume haute précision",
      ctaLabel: "Voir le flacon 3D",
      href: "/products/onde-d-or",
      accentHex: "#D4B67B",
      image: CAMPAIGN_MEDIA.heroBottle,
      objectPos: "center 42%",
    },
    {
      num: "04",
      eyebrow: "Signature & garde",
      title: "L'écrin vert olive.",
      body: "Protégé de la lumière dans son cylindre rigide emblématique, chaque flacon porte son certificat numérique QR nominatif scellé à la main.",
      specs: [
        { label: "Protection", value: "Cylindre opaque olive" },
        { label: "Authenticité", value: "Sceau & QR nominatif" },
      ],
      detail: "Traçabilité individuelle par lot",
      ctaLabel: "Composer un coffret",
      href: "/compose-box",
      accentHex: "#B59A64",
      image: CAMPAIGN_MEDIA.giftCoffret,
      objectPos: "center center",
    },
  ],
  en: [
    {
      num: "01",
      eyebrow: "Cap Bon, Nabeul",
      title: "Harvested at dawn.",
      body: "Bitter orange blossoms are gathered by hand before sunrise, preserving the clearest and brightest expression of Mediterranean neroli.",
      specs: [
        { label: "Origin", value: "Nabeul groves" },
        { label: "Extraction", value: "Copper steam slow" },
      ],
      detail: "Gentle copper steam distillation",
      ctaLabel: "Explore Silken Wave",
      href: "/collections#soyeuse",
      accentHex: "#DEC694",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      objectPos: "center 36%",
    },
    {
      num: "02",
      eyebrow: "Dark chamber",
      title: "90 days of stillness.",
      body: "Each extrait rests in darkened vessels until woods, resins and citrus knit seamlessly into one enduring wave.",
      specs: [
        { label: "Maceration", value: "90 days minimum" },
        { label: "Concentration", value: "28% Pure Extrait" },
      ],
      detail: "Unrushed aging before bottling",
      ctaLabel: "Find your signature",
      href: "/discover",
      accentHex: "#C4A46A",
      image: CAMPAIGN_MEDIA.notesIngredients,
      objectPos: "center center",
    },
    {
      num: "03",
      eyebrow: "Glass architecture",
      title: "Optical glass & brass.",
      body: "Slender cylindrical silhouette with heavy luminous base, stepped clear collar and magnetic lacquered black cap.",
      specs: [
        { label: "Flacon", value: "Heavy optical glass" },
        { label: "Closure", value: "Magnetic matte black" },
      ],
      detail: "Precision micro-mist atomizer",
      ctaLabel: "Inspect 3D bottle",
      href: "/products/onde-d-or",
      accentHex: "#D4B67B",
      image: CAMPAIGN_MEDIA.heroBottle,
      objectPos: "center 42%",
    },
    {
      num: "04",
      eyebrow: "Protection & seal",
      title: "The olive cylinder.",
      body: "Shielded from light inside its signature rigid tube, every flacon carries an individual hand-sealed QR authenticity certificate.",
      specs: [
        { label: "Vessel", value: "Rigid olive cylinder" },
        { label: "Authenticity", value: "Individual QR seal" },
      ],
      detail: "Unique batch traceability",
      ctaLabel: "Compose a gift box",
      href: "/compose-box",
      accentHex: "#B59A64",
      image: CAMPAIGN_MEDIA.giftCoffret,
      objectPos: "center center",
    },
  ],
  ar: [
    {
      num: "01",
      eyebrow: "الوطن القبلي، نابل",
      title: "القطف عند الفجر.",
      body: "تُجمع أزهار النارنج يدويًا قبل شروق الشمس للحفاظ على أنقى وأشرق خلاصة للنيرولي المتوسطي.",
      specs: [
        { label: "المصدر", value: "بساتين نابل" },
        { label: "الاستخلاص", value: "تقطير نحاسي لطيف" },
      ],
      detail: "تقطير بطيء بالبخار",
      ctaLabel: "اكتشف الموجة الحريرية",
      href: "/collections#soyeuse",
      accentHex: "#DEC694",
      image: CAMPAIGN_MEDIA.ondeSoyeuse,
      objectPos: "center 36%",
    },
    {
      num: "02",
      eyebrow: "غرفة التعتيق",
      title: "90 يومًا من السكون.",
      body: "يستريح كل عطر في أوانٍ معتمة حتى تندمج الأخشاب والراتنجات والحمضيات في موجة واحدة متماسكة.",
      specs: [
        { label: "التعتيق", value: "90 يومًا على الأقل" },
        { label: "التركيز", value: "28% خلاصة نقية" },
      ],
      detail: "سكون تام قبل التعبئة",
      ctaLabel: "اكتشف توقيعك",
      href: "/discover",
      accentHex: "#C4A46A",
      image: CAMPAIGN_MEDIA.notesIngredients,
      objectPos: "center center",
    },
    {
      num: "03",
      eyebrow: "هندسة الزجاج",
      title: "زجاج نقي ومعدن.",
      body: "تصميم أسطواني رشيق بقاعدة ثقيلة مضيئة وغطاء مغناطيسي أسود لامع محاط بالنحاس.",
      specs: [
        { label: "القارورة", value: "زجاج عالي الكثافة" },
        { label: "الإغلاق", value: "غطاء مغناطيسي" },
      ],
      detail: "رذاذ دقيق عالي الجودة",
      ctaLabel: "شاهد القارورة 3D",
      href: "/products/onde-d-or",
      accentHex: "#D4B67B",
      image: CAMPAIGN_MEDIA.heroBottle,
      objectPos: "center 42%",
    },
    {
      num: "04",
      eyebrow: "الحفظ والختم",
      title: "العلبة بلون الزيتون.",
      body: "محمية من الضوء داخل أسطوانتها الصلبة، تحمل كل قارورة شهادة أصالة QR باسمك مختومة يدويًا.",
      specs: [
        { label: "الحماية", value: "علبة أسطوانية معتمة" },
        { label: "الأصالة", value: "شهادة QR رقمية" },
      ],
      detail: "تتبع رقمي لكل دفعة",
      ctaLabel: "صمّم علبة هدية",
      href: "/compose-box",
      accentHex: "#B59A64",
      image: CAMPAIGN_MEDIA.giftCoffret,
      objectPos: "center center",
    },
  ],
};

export function SavoirFaireScrollReel() {
  const { locale } = useLanguage();
  const chapters = CHAPTERS_BY_LOCALE[locale] || CHAPTERS_BY_LOCALE.fr;
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIdxRef = useRef(0);
  const [activeChapterIdx, setActiveChapterIdx] = React.useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const wrapper = wrapperRef.current;
      if (!track || !wrapper) return;

      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: () => `+=${track.scrollWidth - window.innerWidth}`,
          pin: true,
          anticipatePin: 1,
          scrub: 0.85,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextIdx = Math.min(
              chapters.length - 1,
              Math.round(self.progress * (chapters.length - 1))
            );
            if (nextIdx !== activeIdxRef.current) {
              activeIdxRef.current = nextIdx;
              setActiveChapterIdx(nextIdx);
            }
          },
        },
      });
      scrollTriggerRef.current = tween.scrollTrigger || null;

      // Counter-parallax photography + soft depth drift on ghost numerals
      gsap.utils.toArray<HTMLElement>(".reel-slide", track).forEach((slide) => {
        const img = slide.querySelector<HTMLElement>(".reel-slide-img");
        const numeral = slide.querySelector<HTMLElement>(".reel-ghost-num");
        const narrative = slide.querySelector<HTMLElement>(".reel-narrative-block");

        if (img) {
          gsap.fromTo(
            img,
            { xPercent: -6, scale: 1.14 },
            {
              xPercent: 6,
              scale: 1.14,
              ease: "none",
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        }

        if (numeral) {
          gsap.fromTo(
            numeral,
            { xPercent: 18 },
            {
              xPercent: -18,
              ease: "none",
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tween,
                start: "left right",
                end: "right left",
                scrub: true,
              },
            }
          );
        }

        if (narrative) {
          gsap.fromTo(
            narrative,
            { y: 26, opacity: 0.65 },
            {
              y: 0,
              opacity: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: slide,
                containerAnimation: tween,
                start: "left 85%",
                end: "left 25%",
                scrub: true,
              },
            }
          );
        }
      });
    });

    return () => {
      scrollTriggerRef.current = null;
      mm.revert();
    };
  }, [locale, chapters.length]);

  const jumpToChapter = (idx: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const targetY = st.start + (idx / (chapters.length - 1)) * (st.end - st.start);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const headerCopy =
    locale === "ar"
      ? { tag: "الحرفية", title: "من البستان إلى القارورة", hint: "مرّر للاستكشاف" }
      : locale === "en"
      ? { tag: "Savoir-faire", title: "From grove to glass", hint: "Keep scrolling" }
      : { tag: "Savoir-faire", title: "Du verger au flacon", hint: "Faites défiler" };

  return (
    <section
      id="savoir-faire"
      ref={wrapperRef}
      aria-label={headerCopy.title}
      className="relative w-full bg-[#090807] text-[#F4F0E8] border-t border-[rgba(244,240,232,0.1)] overflow-hidden"
    >
      {/* Floating Desktop Chapter Jump Bar — safely positioned below banner + navbar */}
      <div
        className="hidden lg:flex items-center justify-between absolute left-0 right-0 z-30 px-12 pointer-events-none"
        style={{ top: "calc(var(--banner-offset, 0px) + 6rem)" }}
      >
        <div className="flex items-center gap-3 pointer-events-auto">
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#C4A46A] pr-3 border-r border-white/15">
            {headerCopy.tag}
          </span>
          <div className="flex items-center gap-4">
            {chapters.map((c, idx) => {
              const isCurrent = idx === activeChapterIdx;
              return (
                <button
                  key={c.num}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-current={isCurrent ? "step" : undefined}
                  className="group flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span
                    className={`text-[11px] tabular-nums transition-colors ${
                      isCurrent ? "text-[#F4F0E8] font-medium" : "text-[#8E867C] group-hover:text-[#CBC3B6]"
                    }`}
                  >
                    {c.num}
                  </span>
                  <span
                    className={`h-[1.5px] transition-all duration-500 ${
                      isCurrent ? "w-8 bg-[#C4A46A]" : "w-3 bg-white/20 group-hover:bg-white/50"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <span className="text-[11px] tracking-[0.18em] text-[#8E867C] tabular-nums">
          {String(activeChapterIdx + 1).padStart(2, "0")} / 0{chapters.length}
        </span>
      </div>

      {/* Horizontal Cinema Track */}
      <div
        ref={trackRef}
        className="flex flex-col lg:flex-row lg:w-[400vw] lg:h-[100svh] will-change-transform"
      >
        {chapters.map((ch, idx) => (
          <article
            key={ch.num}
            className="reel-slide relative w-full lg:w-[100vw] min-h-[82vh] lg:min-h-0 lg:h-[100svh] shrink-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden border-b lg:border-b-0 lg:border-r border-[rgba(244,240,232,0.08)]"
          >
            {/* Ambient blurred echo tying both halves seamlessly together (desktop only to spare mobile VRAM) */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="hidden lg:block absolute inset-0">
                <Image
                  src={ch.image}
                  alt=""
                  fill
                  aria-hidden="true"
                  sizes="100vw"
                  className="object-cover scale-125 blur-[90px] opacity-[0.16]"
                />
              </div>
              <div
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 72% 48%, ${ch.accentHex}14 0%, rgba(9,8,7,0.92) 62%, #090807 100%)`,
                }}
              />
            </div>

            {/* Left Half: Framed Full-Height Editorial Photography (safe top clearance!) */}
            <div className="lg:col-span-6 relative min-h-[380px] lg:h-full overflow-hidden lg:p-10 lg:pt-[calc(var(--banner-offset,0px)+8.5rem)] lg:pb-12 lg:pl-12">
              <div className="relative w-full h-full overflow-hidden border border-white/10 bg-[#141210] shadow-2xl">
                <div className="reel-slide-img relative w-full h-full">
                  <Image
                    src={ch.image}
                    alt={ch.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 52vw"
                    className="object-cover"
                    style={{ objectPosition: ch.objectPos || "center center" }}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#090807]/65 via-transparent to-[#090807]/20 pointer-events-none" />

                {/* Fine inner caption corner */}
                <span className="hidden sm:inline-block absolute bottom-5 left-5 text-[10px] uppercase tracking-[0.2em] text-[#F4F0E8]/85 bg-[#090807]/55 backdrop-blur-md px-3 py-1.5 border border-white/15">
                  {ch.eyebrow}
                </span>
              </div>
            </div>

            {/* Right Half: Architectural Editorial Story */}
            <div className="lg:col-span-6 relative z-10 px-6 sm:px-12 lg:px-16 xl:px-20 pt-12 pb-16 lg:pt-[calc(var(--banner-offset,0px)+8.5rem)] lg:pb-14 flex flex-col justify-between overflow-hidden">
              {/* Oversized kinetic ghost numeral drifting horizontally */}
              <span
                aria-hidden="true"
                className="reel-ghost-num font-display pointer-events-none select-none absolute right-6 lg:right-16 top-1/2 -translate-y-1/2 text-[#F4F0E8]/[0.045] leading-none will-change-transform"
                style={{ fontSize: "clamp(9rem, 22vw, 21rem)" }}
              >
                {ch.num}
              </span>

              <div className="flex items-center justify-between lg:justify-start gap-4 text-[11px] uppercase tracking-[0.2em]">
                <span style={{ color: ch.accentHex }}>{ch.eyebrow}</span>
                <span className="lg:hidden tabular-nums text-[#8E867C]">
                  {ch.num} / 0{chapters.length}
                </span>
              </div>

              <div className="reel-narrative-block relative z-10 space-y-7 my-10 max-w-xl">
                <h2 className="font-display text-4xl sm:text-5xl xl:text-[3.75rem] font-normal leading-[1.03] text-[#F4F0E8]">
                  {ch.title}
                </h2>

                <div
                  className="w-16 h-[1px]"
                  style={{ backgroundColor: ch.accentHex }}
                  aria-hidden="true"
                />

                <p className="text-[15px] sm:text-base text-[#CBC3B6] leading-[1.82] font-light">
                  {ch.body}
                </p>

                {/* Crisp Two-Column Technical Specification Strip */}
                <dl className="grid grid-cols-2 gap-6 pt-5 border-t border-white/12">
                  {ch.specs.map((spec) => (
                    <div key={spec.label} className="space-y-1">
                      <dt className="text-[10px] uppercase tracking-[0.18em] text-[#8E867C]">
                        {spec.label}
                      </dt>
                      <dd className="font-display text-lg sm:text-xl text-[#F4F0E8] font-normal">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="relative z-10 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-4 pr-12 lg:pr-14">
                <Link
                  href={ch.href}
                  className="inline-flex items-center gap-2.5 text-xs tracking-[0.08em] uppercase text-[#DEC694] hover:text-[#F4F0E8] border-b border-[#C4A46A]/70 pb-1 transition-colors"
                >
                  <span>{ch.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.5} />
                </Link>

                {idx < chapters.length - 1 && (
                  <span className="hidden lg:inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#8E867C]">
                    <span>{headerCopy.hint}</span>
                    <ArrowRight className="w-3 h-3 rtl:rotate-180" strokeWidth={1.5} />
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Scroll-Driven Bottom Brass Progress Hairline (desktop) */}
      <div
        aria-hidden="true"
        className="hidden lg:block absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 z-30"
      >
        <div
          ref={progressRef}
          className="h-full bg-gradient-to-r from-[#6A1D2E] via-[#C4A46A] to-[#DEC694] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </section>
  );
}
