import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  type Variants,
} from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import type SwiperCore from "swiper";
import "swiper/css";
import WorkLightbox from "./WorkLightbox";

/* Images: run `node scripts/optimize-images.mjs` once. It creates small .webp
   copies of your PNGs, and these globs pick them up automatically. */
const asUrls = (m: Record<string, unknown>) => m as Record<string, string>;
const FULL = asUrls(
  import.meta.glob("../assets/images/*.webp", { eager: true, query: "?url", import: "default" }),
);
const THUMB_JPEGS = asUrls(
  import.meta.glob("../assets/images/covers/thumb*.jpeg", { eager: true, query: "?url", import: "default" }),
);
const FILMS = asUrls(
  import.meta.glob("../assets/images/film*.jpeg", { eager: true, query: "?url", import: "default" }),
);
const STREAMS = asUrls(
  import.meta.glob("../assets/images/stream*.jpeg", { eager: true, query: "?url", import: "default" }),
);
const COVERS = asUrls(
  import.meta.glob("../assets/images/covers/*.webp", { eager: true, query: "?url", import: "default" }),
);
const THUMBS = asUrls(
  import.meta.glob("../assets/images/thumbs/*.webp", { eager: true, query: "?url", import: "default" }),
);

/** Collects numbered image files in numeric order. */
const pick = (map: Record<string, string>, prefix: string) =>
  Object.entries(map)
    .map(([path, url]) => {
      const m = path.match(/\/([A-Za-z]+)(\d+)\.(webp|jpeg)$/);
      return m && m[1] === prefix ? { n: Number(m[2]), format: m[3], url } : null;
    })
    .filter((x): x is { n: number; format: string; url: string } => x !== null)
    .sort((a, b) => a.n - b.n || (a.format === b.format ? 0 : a.format === "webp" ? -1 : 1))
    .filter((image, index, images) => index === 0 || image.n !== images[index - 1].n)
    .map((x) => x.url);

const FLYER_JPEGS = asUrls(
  import.meta.glob("../assets/images/flyer*.jpeg", { eager: true, query: "?url", import: "default" }),
);

const group = (prefix: string) => ({
  full: pick(FULL, prefix),
  covers: pick(COVERS, prefix),
  thumbs: pick(THUMBS, prefix),
});

const FLYERS = group("flyer");
const FLYER_IMAGES = pick({ ...FULL, ...FLYER_JPEGS }, "flyer");
const STREAMERS = group("streamer");
const STREAM_IMAGES = pick(STREAMS, "stream");
const STREAMER_IMAGES = [...STREAM_IMAGES, ...STREAMERS.full];
const POSTERS = group("poster");
const THUMBNAILS = group("thumb");
const AI_FILMS = [...new Set(pick(FILMS, "film"))];
const THUMBNAIL_IMAGES = pick({ ...FULL, ...THUMB_JPEGS }, "thumb");

const LABEL = "Selected work";
const HEADLINE_ONE = "Designs that";
const HEADLINE_TWO = "speak for themselves.";
const INTRO =
  "A look at the flyers, AI films, stream visuals and thumbnails I've created. Pick a category to browse the full collection.";

const AUTOPLAY_DELAY = 3200;

type Category = {
  id: string;
  title: string;
  subtitle: string;
  folder: string;
  images: string[];
  thumbs: string[];
  cover?: string;
  /** "landscape" shows a wide image whole on phones/tablets and fills the card on desktop. */
  fit: "cover" | "landscape";
  /** Grid width on desktop. */
  span: string;
  glow: string; // placeholder tint when there is no cover yet
};

const CATEGORIES: Category[] = [
  {
    id: "flyers",
    title: "Flyers",
    subtitle: "Print & digital promos",
    folder: "src/assets/images/work/flyers",
    images: [...FLYER_IMAGES, ...POSTERS.full],
    thumbs: [...FLYERS.thumbs, ...POSTERS.thumbs],
    cover: FLYERS.covers[0] ?? FLYER_IMAGES[0],
    fit: "cover",
    span: "lg:col-span-4",
    glow: "glow-blue",
  },
  {
    id: "ai-filmmaking",
    title: "AI Filmmaking",
    subtitle: "AI-generated films",
    folder: "src/assets/images",
    images: AI_FILMS,
    thumbs: [],
    cover: AI_FILMS[0],
    fit: "landscape",
    span: "lg:col-span-8",
    glow: "glow-green-strong",
  },
  {
    id: "streamers",
    title: "Streamer designs",
    subtitle: "Overlays, banners & branding",
    folder: "src/assets/images/work/streamers",
    images: STREAMER_IMAGES,
    thumbs: [],
    cover: STREAM_IMAGES[0] ?? STREAMERS.covers[0],
    fit: "cover",
    span: "lg:col-span-4",
    glow: "glow-blue",
  },
  {
    id: "thumbnails",
    title: "Thumbnails",
    subtitle: "Video & content thumbnails",
    folder: "src/assets/images",
    images: THUMBNAIL_IMAGES,
    thumbs: [],
    cover: THUMBNAILS.covers[0],
    fit: "landscape",
    span: "lg:col-span-8",
    glow: "glow-blue",
  },
];

/* ───────────── Motion ───────────── */

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
};

const lineReveal: Variants = {
  hidden: { y: "115%" },
  show: { y: 0, transition: { duration: 1, ease } },
};

/* ───────────── Helpers ───────────── */

/** True from 1024px up. Only one layout is mounted at a time, which keeps phones light. */
const DESKTOP_QUERY = "(min-width: 1024px)";
function useIsDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(DESKTOP_QUERY);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
}

/* ───────────── Card ───────────── */

const IMAGE_FIT: Record<Category["fit"], string> = {
  cover: "object-cover",
  // Wide images stay fully visible on phones/tablets, then fill the wide desktop card.
  landscape: "object-contain px-4 pb-28 pt-20 sm:px-6 lg:object-cover lg:p-0",
};

function WorkCard({ category, onOpen }: { category: Category; onOpen: () => void }) {
  const { title, subtitle, cover, images, fit, glow } = category;
  const count = images.length;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${title} gallery`}
      className="group relative isolate block h-full w-full cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-neutral-950 text-left transition-colors duration-500 hover:border-green/50"
    >
      {/* Cover image or placeholder */}
      {cover ? (
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`absolute inset-0 -z-10 h-full w-full transition-transform duration-1200 ease-out group-hover:scale-105 ${IMAGE_FIT[fit]}`}
        />
      ) : (
        <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-neutral-950">
          <div className={`absolute -right-16 -top-16 h-80 w-80 ${glow}`} />
        </div>
      )}

      {/* Readability gradient */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/15 to-black/50 transition-opacity duration-700 group-hover:opacity-90"
      />

      {/* Piece count */}
      <div className="absolute inset-x-0 top-0 flex justify-end p-5 sm:p-6">
        <span className="rounded-full border border-white/20 bg-black/60 px-3 py-1.5 font-oswald text-[0.68rem] uppercase tracking-[0.18em] text-white/80">
          {count > 0 ? `${count} ${count === 1 ? "piece" : "pieces"}` : "Coming soon"}
        </span>
      </div>

      {/* Title */}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <h3 className="font-anton text-[1.7rem] uppercase leading-[1.02] tracking-wide text-white sm:text-3xl">
          {title}
        </h3>
        <p className="mt-2 truncate font-oswald text-xs uppercase tracking-[0.18em] text-white/60 sm:text-[0.8rem]">
          {subtitle}
        </p>
      </div>
    </button>
  );
}

/* ───────────── Mobile / tablet carousel ───────────── */

function WorkCarousel({
  paused,
  onOpen,
}: {
  paused: boolean;
  onOpen: (id: string) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [swiper, setSwiper] = useState<SwiperCore | null>(null);
  const [current, setCurrent] = useState(0);
  const inView = useInView(wrapRef, { amount: 0.3 });

  const [reduceMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  // Auto-swipe only while the carousel is on screen and no gallery is open.
  useEffect(() => {
    if (!swiper || swiper.destroyed || !swiper.autoplay || reduceMotion) return;
    if (inView && !paused) swiper.autoplay.start();
    else swiper.autoplay.stop();
  }, [inView, paused, swiper, reduceMotion]);

  return (
    <div ref={wrapRef}>
      <Swiper
        modules={[Autoplay, Keyboard, A11y]}
        onSwiper={setSwiper}
        onSlideChange={(s) => setCurrent(s.realIndex)}
        loop
        grabCursor
        speed={800}
        keyboard={{ enabled: true }}
        autoplay={
          reduceMotion
            ? false
            : { delay: AUTOPLAY_DELAY, disableOnInteraction: false, pauseOnMouseEnter: true }
        }
        breakpoints={{
          0: { slidesPerView: 1.12, spaceBetween: 14 },
          640: { slidesPerView: 2.1, spaceBetween: 18 },
        }}
        a11y={{ prevSlideMessage: "Previous category", nextSlideMessage: "Next category" }}
      >
        {CATEGORIES.map((category) => (
          <SwiperSlide key={category.id} style={{ height: "auto" }}>
            <div className="h-108 sm:h-120">
              <WorkCard category={category} onOpen={() => onOpen(category.id)} />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Progress pills */}
      <div className="mt-7 flex items-center justify-center gap-2">
        {CATEGORIES.map((category, i) => (
          <button
            key={category.id}
            type="button"
            aria-label={`Go to ${category.title}`}
            aria-current={i === current}
            onClick={() => swiper?.slideToLoop(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === current ? "w-8 bg-green" : "w-1.5 bg-white/25"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* ───────────── Section ───────────── */

export default function Work() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = CATEGORIES.find((c) => c.id === activeId) ?? null;
  const isDesktop = useIsDesktop();

  return (
    <section
      id="work"
      className="relative isolate overflow-hidden bg-black py-20 sm:py-28 lg:py-36"
    >
      {/* Oversized outlined word */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-3%] top-6 -z-10 select-none font-gothic text-[clamp(8rem,28vw,26rem)] uppercase leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.05)]"
      >
        Work
      </div>

      {/* Soft brand glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[30%] h-[55vmin] w-[55vmin] glow-blue" />
        <div className="absolute bottom-[-5%] right-[-10%] h-[50vmin] w-[50vmin] glow-green" />
      </div>

      <div className="mx-auto w-full max-w-350 px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px" }}
          className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between xl:gap-16"
        >
          <div>
            <motion.p
              variants={fadeUp}
              className="font-oswald text-sm uppercase tracking-[0.2em] text-white/85"
            >
              <span className="mr-2 text-green">[</span>
              {LABEL}
              <span className="ml-2 text-green">]</span>
            </motion.p>

            <h2 className="mt-6">
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  variants={lineReveal}
                  className="block font-anton text-[clamp(2.4rem,7.5vw,5.5rem)] uppercase leading-[0.98] tracking-[0.005em] text-white xl:text-[clamp(3rem,4.6vw,4.75rem)]"
                >
                  {HEADLINE_ONE}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  variants={lineReveal}
                  className="block w-fit bg-linear-to-r from-green via-green-light to-blue-light bg-clip-text font-anton text-[clamp(2.4rem,7.5vw,5.5rem)] uppercase leading-[0.98] tracking-[0.005em] text-transparent xl:text-[clamp(3rem,4.6vw,4.75rem)]"
                >
                  {HEADLINE_TWO}
                </motion.span>
              </span>
            </h2>
          </div>

          <motion.p
            variants={fadeUp}
            className="max-w-md text-[0.95rem] leading-relaxed text-white/60 sm:text-base xl:pb-2"
          >
            {INTRO}
          </motion.p>
        </motion.div>

        {/* Categories */}
        {isDesktop ? (
          /* Desktop: each row pairs a standard card with a wide card. */
          <motion.div
            key="desktop-grid"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-8% 0px" }}
            className="mt-16 grid grid-cols-12 gap-5"
          >
            {CATEGORIES.map((category) => (
              <motion.div
                key={category.id}
                variants={fadeUp}
                className={`${category.span} h-112 xl:h-128`}
              >
                <WorkCard category={category} onOpen={() => setActiveId(category.id)} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Phone + tablet: auto-swiping carousel. */
          <motion.div
            key="mobile-carousel"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ duration: 1, ease, delay: 0.1 }}
            className="mt-12 sm:mt-16"
          >
            <WorkCarousel paused={activeId !== null} onOpen={setActiveId} />
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <WorkLightbox
            key={active.id}
            title={active.title}
            subtitle={active.subtitle}
            images={active.images}
            thumbs={active.thumbs}
            folderHint={active.folder}
            onClose={() => setActiveId(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}