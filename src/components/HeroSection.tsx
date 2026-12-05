import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, GraduationCap, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  const animateProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F5F8FC] via-white to-white border-b border-slate-200/70">
      {/* Subtle architectural grid backdrop */}
      <div className="absolute inset-0 bg-healthcare-grid pointer-events-none" aria-hidden="true" />
      <div
        className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#3159A5]/5 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Brand, Headline, Course Highlights & CTAs */}
          <motion.div {...animateProps} className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#233E70] text-white text-xs font-bold tracking-wider uppercase">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
                Institute Code: 0733
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-slate-200 text-[#233E70] text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
                Patoda, Dist. Beed
              </span>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#F15A0A]">
                Pragati Nursing School · A.N.M. / G.N.M.
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-[#233E70] leading-[1.12]">
                Build Your Future in Nursing
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Begin your journey toward a rewarding career in nursing, maternal care, child health, and community healthcare.
              </p>
            </div>

            {/* Two Prominent Course Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <Link
                to="/courses/anm"
                className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-[#3159A5] shadow-xs hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#233E70]/10 text-[#233E70]">
                    A.N.M.
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-[#F15A0A] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <p className="font-bold text-[#233E70] text-sm">Auxiliary Nurse Midwifery</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
                    2 Years
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-[#3159A5]" aria-hidden="true" />
                    12th Pass
                  </span>
                </div>
              </Link>

              <Link
                to="/courses/gnm"
                className="group p-4 bg-white rounded-xl border border-slate-200 hover:border-[#3159A5] shadow-xs hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#F15A0A]/12 text-[#F15A0A]">
                    G.N.M.
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-[#F15A0A] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <p className="font-bold text-[#233E70] text-sm">General Nursing &amp; Midwifery</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#F15A0A]" aria-hidden="true" />
                    3 Years
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-[#3159A5]" aria-hidden="true" />
                    12th Pass
                  </span>
                </div>
              </Link>
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/admissions#enquiry-form"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#F15A0A] hover:bg-[#D94E06] text-white font-semibold text-sm sm:text-base shadow-sm transition-colors min-h-[48px]"
              >
                <span>Apply for Admission</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/courses"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-[#F5F8FC] text-[#233E70] border border-[#233E70]/25 font-semibold text-sm sm:text-base transition-colors min-h-[48px]"
              >
                <span>Explore Courses</span>
              </Link>
              <a
                href="tel:+919422536864"
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-[#3159A5] hover:text-[#233E70]"
              >
                <PhoneCall className="w-4 h-4 text-[#F15A0A]" aria-hidden="true" />
                <span>9422536864</span>
              </a>
            </div>
          </motion.div>

          {/* Right Column: High-Resolution Nursing Visual with Subtle Parallax & Layered Frame */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-slate-100 aspect-[16/10] sm:aspect-[16/11]">
              <img
                src="/images/hero-nursing.jpg"
                alt="Indian nursing student in clinical uniform holding a patient care clipboard in a bright nursing training ward"
                fetchPriority="high"
                width={1280}
                height={800}
                className="w-full h-full object-cover object-top hero-parallax-img"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#172A4E]/75 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F15A0A] bg-white/95 inline-block px-2.5 py-0.5 rounded mb-1.5">
                    Admissions Enquiry Open
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-white">
                    Pragati Nursing School · Kranti Nagar, Patoda
                  </p>
                </div>
                <Link
                  to="/courses#syllabus"
                  className="text-xs font-semibold text-white underline underline-offset-4 hover:text-orange-200 shrink-0"
                >
                  Explore Interactive Syllabus →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
