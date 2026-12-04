import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";
import portrait from "../assets/images/about.webp";

const NAME = "Gr8 Konfidence";
const ROLE = "Creative Designer";
const LOCATION = "Accra, Ghana";

const LABEL = "About me";
const HEADLINE_ONE = "I turn ideas into";
const HEADLINE_TWO = "brands people remember.";

const PARAGRAPHS = [
  "I'm Emmanuel Obiri Odame popularly known as gr8.konfidence, a Ghanaian IT professional and multidisciplinary creative director holding a Diploma and BSc in Information Technology.",
  "My work sits at the intersection of technology and visual media-combining hands-on experience in responsive web development, user-centred Ul design, and IT support with graphic design, photography, videography, and brand strategy.",
  "Leveraging generative Al tools, prompt engineering, Adobe Premiere Pro, and After Effects, I build intuitive digital interfaces while producing Al-driven films, music videos, and social media content.",
  "Dependable and detail-oriented, I focus on applying emerging technologies to solve practical problems and shape standout online presences for brands and talent."
];

const STATS = [
  { value: 6, suffix: "+", label: "Years of experience" },
  { value: 4000, suffix: "+", label: "Projects delivered" },
  { value: 300, suffix: "+", label: "Brands elevated" },
  { value: 900, suffix: "+", label: "Recommendations" },
];

const DISCIPLINES = [
  "Graphic Design",
  "Creative Direction",
  "Social Media Management",
  "Shape Brands",
  "Music Video Direction",
  "Content Creation",
  "Talent Management",
  "Video Editing",
  "AI Filmmaking",
  "Prompt Engineering",
  "Videography",
  "Photography",
];

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
};

const lineReveal: Variants = {
  hidden: { y: "115%" },
  show: { y: 0, transition: { duration: 1, ease } },
};

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 1.8,
      ease,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export default function About() {
  const photoRef = useRef<HTMLDivElement>(null);

  // Subtle parallax: the photo drifts slightly inside its frame as you scroll.
  const { scrollYProgress } = useScroll({
    target: photoRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section
      id="about"
      className="relative isolate overflow-hidden bg-black py-20 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-4%] top-8 -z-10 select-none font-gothic text-[clamp(8rem,28vw,26rem)] uppercase leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.06)]"
      >
        About
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[-10%] top-[20%] h-[55vmin] w-[55vmin] glow-green" />
        <div className="absolute bottom-[0%] right-[-10%] h-[50vmin] w-[50vmin] glow-blue" />
      </div>

      <div className="mx-auto grid w-full max-w-350 items-start gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <motion.div
          ref={photoRef}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 1.1, ease }}
          className="relative mx-auto w-full max-w-md lg:sticky lg:top-28 lg:col-span-5 lg:max-w-none"
        >
          <div
            aria-hidden
            className="absolute -bottom-4 -right-4 h-full w-full rounded-sm border border-green/40 sm:-bottom-5 sm:-right-5"
          />

          <div className="relative aspect-4/5 w-full overflow-hidden rounded-sm bg-white/3">
            <motion.img
              src={portrait}
              alt={`Portrait of ${NAME}`}
              loading="lazy"
              decoding="async"
              style={{ y: imageY }}
              className="absolute inset-0 h-[112%] w-full object-cover object-top hover-color"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/70 to-transparent"
            />
            {[
              "left-3 top-3 border-l border-t",
              "right-3 top-3 border-r border-t",
              "bottom-3 left-3 border-b border-l",
              "bottom-3 right-3 border-b border-r",
            ].map((pos) => (
              <span
                key={pos}
                aria-hidden
                className={`pointer-events-none absolute h-5 w-5 border-white/70 ${pos}`}
              />
            ))}

            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-anton text-2xl uppercase leading-none tracking-wide text-white sm:text-3xl">
                  {NAME}
                </p>
                <p className="mt-1.5 font-oswald text-xs uppercase tracking-[0.2em] text-green-light sm:text-sm">
                  {ROLE}
                </p>
              </div>
              <p className="hidden font-oswald text-xs uppercase tracking-[0.2em] text-white/70 sm:block">
                {LOCATION}
              </p>
            </div>
          </div>
        </motion.div>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px" }}
          className="lg:col-span-7 lg:pt-4"
        >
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
                className="block font-anton text-[clamp(2.4rem,7.5vw,5.5rem)] uppercase leading-[0.98] tracking-[0.005em] text-white"
              >
                {HEADLINE_ONE}
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span
                variants={lineReveal}
                className="block w-fit bg-linear-to-r from-green via-green-light to-blue-light bg-clip-text font-anton text-[clamp(2.4rem,7.5vw,5.5rem)] uppercase leading-[0.98] tracking-[0.005em] text-transparent"
              >
                {HEADLINE_TWO}
              </motion.span>
            </span>
          </h2>

          <div className="mt-8 max-w-2xl space-y-5">
            {PARAGRAPHS.map((text) => (
              <motion.p
                key={text}
                variants={fadeUp}
                className="text-[0.95rem] leading-relaxed text-white/60 sm:text-base lg:text-[1.05rem]"
              >
                {text}
              </motion.p>
            ))}
          </div>

          {/* Stats */}
          <motion.dl
            variants={fadeUp}
            className="mt-12 grid grid-cols-2 border-y border-white/10 sm:grid-cols-4"
          >
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={`px-1 py-6 sm:px-5 sm:py-8 ${
                  i % 2 === 1 ? "border-l border-white/10" : ""
                } ${i >= 2 ? "border-t border-white/10 sm:border-t-0" : ""} ${
                  i === 2 ? "sm:border-l sm:border-white/10" : ""
                } ${i === 0 ? "sm:pl-0" : ""}`}
              >
                <dt className="font-anton text-4xl leading-none text-white sm:text-5xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </dt>
                <dd className="mt-2 font-oswald text-[0.7rem] uppercase tracking-[0.18em] text-white/50 sm:text-xs">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
          
          <motion.div variants={fadeUp} className="mt-10">
            <p className="font-oswald text-xs uppercase tracking-[0.2em] text-white/50">
              What I do
            </p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {DISCIPLINES.map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-white/15 px-4 py-2 font-oswald text-xs uppercase tracking-[0.14em] text-white/80 transition-colors duration-300 hover:border-green hover:text-green-light sm:text-[0.8rem]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}