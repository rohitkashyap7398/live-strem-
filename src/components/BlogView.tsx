import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useInView,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Mail,
  Minus,
  Plus,
  Rocket,
  Search,
  Send,
  Star,
  X,
} from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  BLOG_FAQS,
  BLOG_MEDIA,
  BlogArticle,
  BlogCategory,
  READER_RECEIPTS,
} from '../data/blogData';
import type { NavPageId } from './Navbar';
import { submitStudentLead } from '../utils/leadSubmission';

export interface BlogViewProps {
  initialCategory?: BlogCategory;
  navNonce?: number;
  onRequestCallback: () => void;
  onExploreCourses: () => void;
  onNavigatePage?: (page: NavPageId) => void;
}

const BrandToolIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-6 h-6',
}) => {
  switch (name) {
    case 'Slack':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.122 2.521a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.268 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.268a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z" />
        </svg>
      );
    case 'Google':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
        </svg>
      );
    case 'Notion':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.14c-.093-.514.28-.887.747-.933z" />
        </svg>
      );
    case 'GitHub':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      );
    case 'Drive':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.71 3.5L1.15 15l3.43 6 6.55-11.5L7.71 3.5zm8.58 0H9.43l6.56 11.5h6.86L16.29 3.5zM9.73 16l-3.42 6h13.71l3.42-6H9.73z" />
        </svg>
      );
    case 'Linear':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path
            d="M2.5 13.5l8 8M4.5 9.5l10 10M8.5 5.5l10 10M13 3l8 8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'Zendesk':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M11 4v8.5L3 4h8zm2 16v-8.5l8 8.5h-8zM3 20a4 4 0 0 0 8 0H3zm18-16a4 4 0 0 0-8 0h8z" />
        </svg>
      );
    case 'Salesforce':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M10.1 6.2a4.3 4.3 0 0 1 7.6 1.2 3.8 3.8 0 0 1 4.1 3.8 3.9 3.9 0 0 1-3.9 3.9H6.5a3.7 3.7 0 0 1-.5-7.3 4.3 4.3 0 0 1 4.1-1.6z" />
        </svg>
      );
    case 'HubSpot':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="12" cy="4.5" r="1.8" />
          <circle cx="18.5" cy="16" r="1.8" />
          <circle cx="5.5" cy="16" r="1.8" />
          <path d="M12 6.3v2.2M15.1 13.8l2 1.2M8.9 13.8l-2 1.2" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case 'Teams':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <rect x="3" y="6" width="11" height="12" rx="2" />
          <path d="M7 10h3m-1.5 0v5" stroke="#0B120F" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17.5" cy="8.5" r="2.2" />
          <path d="M15.5 12h4a1.5 1.5 0 0 1 1.5 1.5V17a2 2 0 0 1-2 2h-3.5v-7z" opacity="0.8" />
        </svg>
      );
    case 'Orbit':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
          <path d="M4 14c2.5-3 5-3 7.5 0s5 3 8.5 0" strokeLinecap="round" />
          <path d="M4 9c2.5-3 5-3 7.5 0s5 3 8.5 0" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
  }
};

const BinaryScrambleText: React.FC<{
  text: string;
  className?: string;
  triggerKey?: string | number;
  durationMs?: number;
}> = ({ text, className = '', triggerKey, durationMs = 500 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-20px' });
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!isInView) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(text);
      return;
    }

    const chars = text.split('');
    const totalFrames = Math.max(11, Math.round(durationMs / 32));
    let frame = 0;

    const timer = window.setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const lockedCount = Math.floor(progress * chars.length);

      const next = chars
        .map((ch, idx) => {
          if (ch === ' ' || ch === '.' || ch === '·' || ch === ',') return ch;
          if (idx < lockedCount) return ch;
          return (idx + frame) % 2 === 0 ? '1' : '0';
        })
        .join('');

      setDisplay(next);
      if (frame >= totalFrames) {
        window.clearInterval(timer);
        setDisplay(text);
      }
    }, 32);

    return () => window.clearInterval(timer);
  }, [text, isInView, triggerKey, durationMs]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};

const MATRIX_ROWS = [
  '1100101001110100101100101011010010110101',
  '0011010110001011010011010100101101001010',
  '1010110010101101001011001011010011010110',
  '0101001101010010110100110100101100101001',
  '1101001011010100101101001011010010110111',
  '0010110100101011010010110100101101001000',
  '1001101011001010110100110100101100101110',
  '0110010100110101001011001011010011010001',
  '1100101001110100101100101011010010110101',
  '0011010110001011010011010100101101001010',
  '1010110010101101001011001011010011010110',
  '0101001101010010110100110100101100101001',
  '1101001011010100101101001011010010110111',
  '0010110100101011010010110100101101001000',
];

const BinaryImageReveal: React.FC<{
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  revealKey?: string | number;
  badgeText?: string;
}> = ({ src, alt, className = '', imgClassName = '', revealKey, badgeText }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: '-20px' });
  const [showMatrix, setShowMatrix] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    if (!isInView) return;
    setShowMatrix(true);
    const t = window.setTimeout(() => setShowMatrix(false), 620);
    return () => window.clearTimeout(t);
  }, [isInView, revealKey, src]);

  return (
    <div ref={containerRef} className={`relative overflow-hidden bg-[#06120D] ${className}`}>
      {!imgFailed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover transition-all duration-700 ${
            showMatrix ? 'scale-[1.04] grayscale contrast-150 opacity-35' : 'scale-100 opacity-100'
          } ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#072C1E] via-[#0F1F18] to-[#07110D] flex flex-col items-center justify-center p-4 text-center">
          <BookOpen className="w-7 h-7 text-emerald-300/80 mb-2" />
          <span className="text-xs font-medium text-emerald-100/90 line-clamp-2">{alt}</span>
        </div>
      )}

      <AnimatePresence>
        {showMatrix && (
          <motion.div
            initial={{ opacity: 0.98 }}
            animate={{ opacity: 0.95 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="absolute inset-0 bg-[#05140E]/92 flex flex-col justify-between p-2 overflow-hidden select-none pointer-events-none"
          >
            {MATRIX_ROWS.map((row, i) => (
              <div
                key={i}
                className="font-mono text-[9px] leading-none tracking-[0.2em] text-emerald-300/80 whitespace-nowrap overflow-hidden"
                style={{ opacity: 0.38 + (i % 4) * 0.16 }}
              >
                {row}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {badgeText && (
        <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-md bg-[#09120E]/90 backdrop-blur-md text-emerald-200 text-[11px] font-medium shadow-sm border border-emerald-400/25">
          {badgeText}
        </div>
      )}
    </div>
  );
};

const EqualizerTicks: React.FC<{
  activeBars?: number;
  totalBars?: number;
  className?: string;
}> = ({ activeBars = 12, totalBars = 20, className = '' }) => {
  return (
    <div className={`flex items-end gap-[3px] h-4 ${className}`} aria-hidden="true">
      {Array.from({ length: totalBars }).map((_, idx) => {
        const isLit = idx < activeBars;
        const baseH = 42 + ((idx * 17) % 58);
        return (
          <span
            key={idx}
            style={{
              height: `${baseH}%`,
              transformOrigin: 'bottom',
              animationDuration: isLit ? `${1.8 + (idx % 5) * 0.25}s` : '3.2s',
              animationDelay: `${(idx * 0.06).toFixed(2)}s`,
            }}
            className={`w-[3.5px] rounded-[1px] animate-eq-bar ${
              isLit ? 'bg-[#34D399]' : 'bg-white/[0.12]'
            }`}
          />
        );
      })}
    </div>
  );
};

const SectionKicker: React.FC<{ num: string; label: string }> = ({ num, label }) => (
  <div className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#111915] border border-white/[0.1] shadow-xs text-[11px] font-medium text-neutral-300">
    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-[#6EE7B7] font-mono text-[10px] font-semibold tabular-nums">
      {num}
    </span>
    <BinaryScrambleText text={label} />
  </div>
);

const WordReveal: React.FC<{
  children: React.ReactNode;
  progress: any;
  range: [number, number];
}> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.3, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {children}
    </motion.span>
  );
};

/* -------------------------------------------------------------------------- */
/* Exact Dark Forest Curved Text-Stream Funnel (from 2nd reference video)     */
/* -------------------------------------------------------------------------- */
const DarkTextStreamFunnel: React.FC<{
  onExploreCourses: () => void;
  onJumpToNotes: () => void;
}> = ({ onExploreCourses, onJumpToNotes }) => {
  const [badgeIdx, setBadgeIdx] = useState(0);

  const cyclingBadges = [
    { label: 'Merged 3 scattered doubts', dot: 'merge' },
    { label: 'Filed IGNITE-2291', dot: 'file' },
    { label: 'Routed to Rohit Sir', dot: 'route' },
    { label: 'Verified by Placement Cell', dot: 'check' },
  ];

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setBadgeIdx((prev) => (prev + 1) % cyclingBadges.length);
      }
    }, 2400);
    return () => window.clearInterval(id);
  }, [cyclingBadges.length]);

  const incomingStreams = [
    {
      id: 'funnel-in-0',
      source: 'Discord',
      d: 'M -20 44 C 240 44, 420 110, 610 156',
      text: 'RE: IGNITE 1.0 · webhook retry bug before 8:30 PM lab? need Rohit Sir check asap ········· ',
      dur: '15s',
    },
    {
      id: 'funnel-in-1',
      source: 'GitHub',
      d: 'M -20 116 C 235 116, 425 140, 610 158',
      text: 'who reviews PR #148? MERN-15 capstone deploy needs Redux + Redis fix before Fri ········ ',
      dur: '17s',
    },
    {
      id: 'funnel-in-2',
      source: 'DSA Sheet',
      d: 'M -20 198 C 235 198, 425 176, 610 162',
      text: 'IGNITE_2.0_sheet_v3 — sliding window Q48 still stuck · sliding window or two pointer? ···· ',
      dur: '14s',
    },
    {
      id: 'funnel-in-3',
      source: 'Placement',
      d: 'M -20 272 C 240 272, 420 206, 610 164',
      text: 'Mock interview request — Mudit & Honey · TCS & Walmart backend system loop urgent!! ····· ',
      dur: '16s',
    },
  ];

  const unifiedOutputStream =
    '✓ IGNITE-2291 · System Design Lab · Mentored by Rohit Kashyap → ✓ MERN-15 · Production Capstone Shipped → ✓ DSA-104 · Placed at Walmart & TCS → ✓ AI Agents · Reviewed by Aadhya Ma’am → ';

  const avatars = [
    '/assets/aistudio/rohit_kashyap_ceo_portrait.png',
    '/assets/aistudio/faculty_aadhya.png',
    '/assets/aistudio/faculty_nirved_kumar.png',
    '/assets/aistudio/Confident_College_Portrait_in_Caf__Setting3_920d1e74.png',
    '/assets/aistudio/Confident_College_Portrait_in_Navy_Blazer1_e547f0b4.png',
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#03160E] via-[#062216] to-[#070B09] border-b border-emerald-400/10 pt-24 sm:pt-28 pb-10 sm:pb-14">
      {/* Zero-cost radial gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 w-[740px] h-[420px]"
        style={{ background: 'radial-gradient(closest-side, rgba(52, 211, 153, 0.14), transparent)' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar matching video layout */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-5 mb-6 sm:mb-8">
          {/* Left Label */}
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-100/60 self-start md:self-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-200/45" />
            <span>Before TheCodeSpark</span>
          </div>

          {/* Center Social Proof + Cycling Bright Mint Status Pill */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-emerald-100/80">
              <div className="flex -space-x-2">
                {avatars.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt="TheCodeSpark builder"
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-[#051C13]"
                  />
                ))}
              </div>
              <span className="text-emerald-100/75">Trusted by 12,000+ learners</span>
              <span className="inline-flex items-center gap-1 text-emerald-200 font-medium">
                <span className="flex items-center text-emerald-300" aria-hidden="true">
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                </span>
                <span>4.9 on Google</span>
              </span>
            </div>

            <div className="h-9 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={badgeIdx}
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6EE7B7] text-[#03180F] text-xs font-semibold shadow-[0_8px_28px_rgba(110,231,183,0.3)]"
                >
                  <GitBranch className="w-3.5 h-3.5 shrink-0" />
                  <span>{cyclingBadges[badgeIdx].label}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Label */}
          <div className="flex items-center gap-2 text-xs font-medium text-white self-end md:self-center">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6EE7B7] shadow-[0_0_8px_#6EE7B7]" />
            <span>With TheCodeSpark</span>
          </div>
        </div>

        {/* Interactive Curved Funnel SVG Canvas */}
        <div className="relative w-full h-[250px] sm:h-[310px] lg:h-[330px] select-none overflow-hidden">
          <svg
            viewBox="0 0 1200 320"
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full overflow-visible"
            aria-label="Animated workflow funnel showing scattered Discord, GitHub, DSA Sheet, and Placement requests converging into one structured TheCodeSpark stream"
          >
            <defs>
              <linearGradient id="funnelLineFade" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(167, 243, 208, 0.05)" />
                <stop offset="35%" stopColor="rgba(167, 243, 208, 0.16)" />
                <stop offset="100%" stopColor="rgba(110, 231, 183, 0.45)" />
              </linearGradient>

              <linearGradient id="funnelOutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6EE7B7" />
                <stop offset="55%" stopColor="#A7F3D0" />
                <stop offset="100%" stopColor="rgba(236, 253, 245, 0.25)" />
              </linearGradient>

              <mask id="leftStreamFadeMask">
                <rect x="0" y="0" width="635" height="320" fill="url(#maskLeftGrad)" />
              </mask>
              <linearGradient id="maskLeftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="black" stopOpacity="0.15" />
                <stop offset="18%" stopColor="white" stopOpacity="1" />
                <stop offset="86%" stopColor="white" stopOpacity="1" />
                <stop offset="99%" stopColor="black" stopOpacity="0" />
              </linearGradient>

              <mask id="rightStreamFadeMask">
                <rect x="640" y="0" width="560" height="320" fill="url(#maskRightGrad)" />
              </mask>
              <linearGradient id="maskRightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="black" stopOpacity="0" />
                <stop offset="8%" stopColor="white" stopOpacity="1" />
                <stop offset="85%" stopColor="white" stopOpacity="1" />
                <stop offset="100%" stopColor="black" stopOpacity="0.1" />
              </linearGradient>

              {incomingStreams.map((stream) => (
                <path key={stream.id} id={stream.id} d={stream.d} />
              ))}
              <path id="funnel-out" d="M 655 158 C 805 148, 990 124, 1220 96" />
            </defs>

            {/* Left 4 subtle guide curves + traveling textPaths */}
            {incomingStreams.map((stream) => (
              <g key={`curve-${stream.id}`}>
                <path
                  d={stream.d}
                  fill="none"
                  stroke="url(#funnelLineFade)"
                  strokeWidth="1.35"
                />
                <g mask="url(#leftStreamFadeMask)">
                  <text
                    fill="rgba(209, 250, 229, 0.62)"
                    fontSize="12.5"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    dy="-6"
                  >
                    <textPath href={`#${stream.id}`} startOffset="0%">
                      {stream.text}
                      <animate
                        attributeName="startOffset"
                        from="-95%"
                        to="100%"
                        dur={stream.dur}
                        repeatCount="indefinite"
                      />
                    </textPath>
                  </text>
                  <text
                    fill="rgba(209, 250, 229, 0.62)"
                    fontSize="12.5"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    dy="-6"
                  >
                    <textPath href={`#${stream.id}`} startOffset="-95%">
                      {stream.text}
                      <animate
                        attributeName="startOffset"
                        from="-95%"
                        to="100%"
                        dur={stream.dur}
                        begin={`-${parseFloat(stream.dur) / 2}s`}
                        repeatCount="indefinite"
                      />
                    </textPath>
                  </text>
                </g>
              </g>
            ))}

            {/* Right clean unified curve + crisp glowing text stream */}
            <path
              d="M 655 158 C 805 148, 990 124, 1220 96"
              fill="none"
              stroke="url(#funnelOutGrad)"
              strokeWidth="2.1"
            />
            <g mask="url(#rightStreamFadeMask)">
              <text
                fill="#ECFDF5"
                fontSize="13.5"
                fontWeight="500"
                fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
                dy="-9"
              >
                <textPath href="#funnel-out" startOffset="0%">
                  {unifiedOutputStream}
                  <animate
                    attributeName="startOffset"
                    from="-110%"
                    to="100%"
                    dur="16s"
                    repeatCount="indefinite"
                  />
                </textPath>
              </text>
              <text
                fill="#ECFDF5"
                fontSize="13.5"
                fontWeight="500"
                fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
                dy="-9"
              >
                <textPath href="#funnel-out" startOffset="-110%">
                  {unifiedOutputStream}
                  <animate
                    attributeName="startOffset"
                    from="-110%"
                    to="100%"
                    dur="16s"
                    begin="-8s"
                    repeatCount="indefinite"
                  />
                </textPath>
              </text>
            </g>

            {/* Far-left clean category labels matching video left edge */}
            {[
              { y: 27, label: 'Discord' },
              { y: 99, label: 'GitHub' },
              { y: 181, label: 'DSA Sheet' },
              { y: 255, label: 'Placement' },
            ].map((item) => (
              <g key={item.label}>
                <rect
                  x="4"
                  y={item.y - 11}
                  width="68"
                  height="18"
                  rx="4"
                  fill="rgba(4, 24, 15, 0.85)"
                />
                <text
                  x="8"
                  y={item.y + 1}
                  fill="rgba(167, 243, 208, 0.72)"
                  fontSize="11"
                  fontWeight="500"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                >
                  {item.label}
                </text>
              </g>
            ))}

            {/* Central glowing mint-green circle hub (53% across canvas) */}
            <g transform="translate(632, 158)">
              <circle r="44" fill="rgba(110, 231, 183, 0.14)" />
              <circle r="31" fill="#6EE7B7" />
              {/* Merge / Split Glyph matching second video center emblem */}
              <path
                d="M-9 -6 H-3 L2 0 M-9 6 H-3 L2 0 M2 0 H9"
                fill="none"
                stroke="#031B11"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="-10" cy="-6" r="2.2" fill="#031B11" />
              <circle cx="-10" cy="6" r="2.2" fill="#031B11" />
              <circle cx="10" cy="0" r="2.4" fill="#031B11" />
            </g>
          </svg>
        </div>

        {/* Subtle bottom quick links under the funnel */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onJumpToNotes}
            className="px-4 py-2 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#031B11] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Read Field Notes
          </button>
          <button
            type="button"
            onClick={onExploreCourses}
            className="px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-emerald-100 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            Explore IGNITE Cohorts
          </button>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* Main Dark BlogView Component                                               */
/* -------------------------------------------------------------------------- */
export const BlogView: React.FC<BlogViewProps> = ({
  initialCategory = 'All',
  navNonce = 0,
  onRequestCallback,
  onExploreCourses,
  onNavigatePage,
}) => {
  const [boardTeam, setBoardTeam] = useState<string>('All');
  const [boardViewMode, setBoardViewMode] = useState<'Board' | 'List' | 'Timeline'>('Board');
  const [boardSearch, setBoardSearch] = useState('');
  const [customNotes, setCustomNotes] = useState<BlogArticle[]>([]);
  const [isNewNoteOpen, setIsNewNoteOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState<Exclude<BlogCategory, 'All'>>('Field Notes');
  const [noteBody, setNoteBody] = useState('');

  const [heroMetricsSettled, setHeroMetricsSettled] = useState(false);
  const [metricPhase, setMetricPhase] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [stepPaused, setStepPaused] = useState(false);
  const [activeTrackIndex, setActiveTrackIndex] = useState(5);
  const [humanLoopState, setHumanLoopState] = useState<'pending' | 'approved' | 'declined'>('pending');
  const [activeReceiptIndex, setActiveReceiptIndex] = useState(0);

  const [activeHubNode, setActiveHubNode] = useState<string>('GitHub');
  const [scopedPermissions, setScopedPermissions] = useState({
    readRequests: true,
    postUpdates: true,
    deleteMessages: false,
  });
  const [snippetCopied, setSnippetCopied] = useState(false);

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory>(initialCategory);

  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [articleCodeCopied, setArticleCodeCopied] = useState(false);

  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const fieldNotesRef = useRef<HTMLElement>(null);
  const heroBoardRef = useRef<HTMLDivElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroBoardRef,
    offset: ['start end', 'center center'],
  });
  const boardRotateX = useTransform(heroScrollProgress, [0, 1], [10, 0]);
  const boardScale = useTransform(heroScrollProgress, [0, 1], [0.965, 1]);

  const { scrollYProgress: statementProgress } = useScroll({
    target: statementRef,
    offset: ['start 85%', 'center 42%'],
  });

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory, navNonce]);

  useEffect(() => {
    const t = window.setTimeout(() => setHeroMetricsSettled(true), 650);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => {
      setMetricPhase((prev) => (prev === 0 ? 1 : 0));
    }, 3600);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (stepPaused) return;
    const interval = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [stepPaused]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveTrackIndex((prev) => (prev + 1) % 6);
    }, 3000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveReceiptIndex((prev) => (prev + 1) % READER_RECEIPTS.length);
    }, 6200);
    return () => window.clearInterval(interval);
  }, []);

  const allArticles = useMemo(() => [...customNotes, ...BLOG_ARTICLES], [customNotes]);

  const filteredBoardArticles = useMemo(() => {
    return allArticles.filter((item) => {
      const matchesTeam = boardTeam === 'All' || item.boardTeam === boardTeam;
      const q = boardSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.author.name.toLowerCase().includes(q) ||
        item.ticketCode.toLowerCase().includes(q);
      return matchesTeam && matchesSearch;
    });
  }, [allArticles, boardTeam, boardSearch]);

  const filteredGridArticles = useMemo(() => {
    if (selectedCategory === 'All') return allArticles;
    return allArticles.filter((a) => a.category === selectedCategory);
  }, [allArticles, selectedCategory]);

  const boardTeams = [
    { id: 'All', label: 'All cohorts', count: 47, icon: Layers },
    { id: 'Engineering', label: 'Full Stack MERN', count: 14, icon: Code2 },
    { id: 'System Design', label: 'System Design', count: 9, icon: Database },
    { id: 'Career & Hiring', label: 'Placement Cell', count: 8, icon: Rocket },
    { id: 'AI & Agents', label: 'GenAI & Agents', count: 8, icon: Cpu },
    { id: 'Cohort Notes', label: 'Java & DSA', count: 10, icon: BookOpen },
  ];

  const handleSubmitNewNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    const newEntry: BlogArticle = {
      id: `custom-note-${Date.now()}`,
      slug: `community-note-${Date.now()}`,
      title: noteTitle.trim(),
      excerpt: noteBody.trim().slice(0, 130) + (noteBody.trim().length > 130 ? '...' : ''),
      category: noteCategory,
      readTime: '3 min read',
      publishedAt: 'Just now',
      author: {
        name: 'IGNITE Builder',
        role: 'TheCodeSpark Student Submission',
        avatar: '/assets/aistudio/rohit_kashyap_ceo_portrait.png',
      },
      coverImage: BLOG_MEDIA.workspaceLaptop,
      boardColumn: 'triaged',
      boardTeam:
        noteCategory === 'AI & Agents'
          ? 'AI & Agents'
          : noteCategory === 'Career & Hiring'
          ? 'Career & Hiring'
          : 'Engineering',
      ticketCode: `NOTE-${Math.floor(1000 + Math.random() * 8999)}`,
      statusTag: 'Triaged',
      sections: [
        {
          heading: 'Submitted Field Note',
          paragraphs: [noteBody.trim()],
        },
      ],
      keyTakeaways: [
        'Submitted directly from the interactive TheCodeSpark Calm Board.',
        'Queued for mentor editorial review.',
      ],
    };
    setCustomNotes((prev) => [newEntry, ...prev]);
    setNoteTitle('');
    setNoteBody('');
    setIsNewNoteOpen(false);
  };

  const handleCopySnippet = (codeText: string, isArticleModal = false) => {
    navigator.clipboard?.writeText(codeText).catch(() => {});
    if (isArticleModal) {
      setArticleCodeCopied(true);
      window.setTimeout(() => setArticleCodeCopied(false), 1800);
    } else {
      setSnippetCopied(true);
      window.setTimeout(() => setSnippetCopied(false), 1800);
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = newsletterEmail.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!valid) {
      setNewsletterStatus('error');
      return;
    }
    setNewsletterStatus('subscribed');
    setNewsletterEmail('');
    void submitStudentLead({
      formType: 'Blog Newsletter Subscription',
      name: 'Blog Reader',
      email: trimmedEmail,
      enquiryFor: 'Field Notes Monthly Newsletter',
      allowMissingPhone: true,
    }).catch(() => undefined);
  };

  const scrollToFieldNotes = () => {
    fieldNotesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const stepItems = [
    {
      num: '01 / Doubt Intake',
      title: 'Messy question in, structured spec out.',
      desc: 'Our mentor triage logs it as NOTE-2291 before the 8:30 PM live lab and pinpoints the exact bottleneck.',
      badge: 'Triaged · 01:02:14',
      image: BLOG_MEDIA.workspaceLaptop,
      toastAuthor: 'Nirved Kumar · Java & DSA Lead',
      toastRole: '#ignite-2',
      toastText: 'can we cover idempotent webhook retries in tonight’s live lab? Capstone ships Monday',
    },
    {
      num: '02 / Architecture',
      title: 'Playbooks verify. Mentors guide deeper.',
      desc: 'Redis atomic lock verified cleanly with table-driven tests and routed to production code review.',
      badge: 'Playbook SYS-01 · Verified',
      image: BLOG_MEDIA.penNotebook,
      toastAuthor: 'Playbook SYS-01 · Verified',
      toastRole: 'NOTE-2291 · 11:02',
      toastText: 'Idempotency contract passed unit suite. Cleared for IGNITE 2.0 capstone repo.',
    },
    {
      num: '03 / Offer Shipped',
      title: 'Consistent daily reps until it ships.',
      desc: 'Walkthroughs go live, mock interview rounds clear cleanly, and every benchmark is logged in Field Notes.',
      badge: 'Placed · Walmart & TCS',
      image: BLOG_MEDIA.sunlitStudio,
      toastAuthor: 'Placement Cell · To Honey Atalkar',
      toastRole: '14:20',
      toastText: 'Your backend system design deck & live URL passed final review. Ready for tomorrow’s drive.',
    },
  ];

  const sixTracks = [
    { name: 'Foundations & Web', tag: '1/6', summary: 'Internet protocols, TypeScript core, and clean DOM architecture.' },
    { name: 'Java & DSA', tag: '2/6', summary: '14 repeatable patterns across sliding windows, graphs, and DP.' },
    { name: 'MERN Full-Stack', tag: '3/6', summary: 'React state machines, Node APIs, MongoDB, and Redis queues.' },
    { name: 'Generative AI', tag: '4/6', summary: 'LangChain, MCP servers, autonomous agents, and eval guardrails.' },
    { name: 'Cloud & DevOps', tag: '5/6', summary: 'AWS deployments, CI pipelines, Docker, and latency profiling.' },
    { name: 'Intake to Offer', tag: '6/6', summary: 'Day 1 code setup to 50+ hiring partner interviews, end to end.' },
  ];

  const integrationRow1 = [
    { name: 'Slack', emerald: false },
    { name: 'Google', emerald: false },
    { name: 'Linear', emerald: false },
    { name: 'Notion', emerald: true },
    { name: 'Teams', emerald: false },
    { name: 'Salesforce', emerald: true },
    { name: 'Orbit', emerald: false },
    { name: 'Drive', emerald: false },
    { name: 'GitHub', emerald: true },
  ];

  const integrationRow2 = [
    { name: 'Drive', emerald: false },
    { name: 'Google', emerald: true },
    { name: 'Teams', emerald: true },
    { name: 'Linear', emerald: false },
    { name: 'Zendesk', emerald: true },
    { name: 'Drive', emerald: true },
    { name: 'Orbit', emerald: false },
    { name: 'HubSpot', emerald: true },
    { name: 'GitHub', emerald: false },
  ];

  const leftHubNodes = [
    { label: 'Slack', emerald: false, x: '9%', y: '10%' },
    { label: 'Google', emerald: false, x: '22%', y: '10%' },
    { label: 'Linear', emerald: true, x: '9%', y: '41%' },
    { label: 'Orbit', emerald: true, x: '22%', y: '41%' },
    { label: 'Teams', emerald: true, x: '9%', y: '72%' },
    { label: 'Zendesk', emerald: true, x: '22%', y: '72%' },
  ];

  const rightHubNodes = [
    { label: 'Salesforce', emerald: false, x: '71%', y: '10%' },
    { label: 'Drive', emerald: true, x: '84%', y: '10%' },
    { label: 'HubSpot', emerald: true, x: '71%', y: '41%' },
    { label: 'Orbit', emerald: true, x: '84%', y: '41%' },
    { label: 'Notion', emerald: true, x: '71%', y: '72%' },
    { label: 'GitHub', emerald: true, x: '84%', y: '72%' },
  ];

  const metricColumns = [
    {
      value: metricPhase === 0 ? '18 min' : '12 min',
      activeBars: metricPhase === 0 ? 12 : 16,
      desc: 'median live doubt resolution inside IGNITE Discord & labs',
    },
    {
      value: metricPhase === 0 ? '260 hrs' : '320 hrs',
      activeBars: metricPhase === 0 ? 10 : 14,
      desc: 'hands-on live coding, system design & GenAI builds',
    },
    {
      value: metricPhase === 0 ? '71 %' : '94 %',
      activeBars: metricPhase === 0 ? 14 : 18,
      desc: 'of capstone PRs verified cleanly via mentor checklists',
    },
    {
      value: '50+',
      activeBars: 15,
      desc: 'hiring partners across TCS, Walmart, Wipro & Nagarro',
    },
  ];

  const currentReceipt = READER_RECEIPTS[activeReceiptIndex];

  const orbitalDots = [
    { cx: 48, cy: 108 },
    { cx: 108, cy: 108 },
    { cx: 168, cy: 108 },
    { cx: 228, cy: 102 },
    { cx: 266, cy: 60 },
    { cx: 266, cy: 16 },
  ];

  return (
    <div className="min-h-screen bg-[#070B09] text-neutral-100 pb-0 selection:bg-[#6EE7B7] selection:text-[#041A11]">
      {/* ===================================================================== */}
      {/* HERO FUNNEL (2nd Reference Video Dark Emerald Curve Animation)        */}
      {/* ===================================================================== */}
      <DarkTextStreamFunnel
        onExploreCourses={onExploreCourses}
        onJumpToNotes={scrollToFieldNotes}
      />

      {/* ===================================================================== */}
      {/* SECTION 1: 3D PERSPECTIVE CALM COHORT BOARD                           */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-16 sm:pb-24 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <SectionKicker num="01" label="1100 10000" />

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl sm:text-5xl lg:text-[60px] font-medium tracking-[-0.03em] leading-[1.06] text-white"
            style={{ textWrap: 'balance' }}
          >
            One calm board for every cohort.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-[15px] text-neutral-400 max-w-lg mx-auto leading-relaxed"
          >
            Engineering doubts, GitHub PRs, and IGNITE architecture field notes arrive from everywhere. TheCodeSpark organizes and ships them here.
          </motion.p>
        </div>

        {/* Tilted Elevated Dark Calm Board */}
        <div ref={heroBoardRef} className="mt-10 sm:mt-12" style={{ perspective: '1300px' }}>
          <motion.div
            style={{ rotateX: boardRotateX, scale: boardScale }}
            className="relative rounded-2xl bg-[#0D1411] border border-white/[0.09] shadow-[0_30px_90px_-20px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-[215px_1fr]">
              {/* Left Sidebar */}
              <aside className="border-b lg:border-b-0 lg:border-r border-white/[0.07] bg-[#0A0F0D] p-4 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-[#147D53] text-white flex items-center justify-center text-[10px] font-bold">
                        CS
                      </span>
                      <span className="text-xs font-semibold text-white">Spark Labs</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-500">⌘K</span>
                  </div>

                  <div>
                    <div className="text-[10px] font-medium text-neutral-500 px-2 mb-1.5">
                      Tracks
                    </div>
                    <div className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
                      {boardTeams.map((team) => {
                        const Icon = team.icon;
                        const active = boardTeam === team.id;
                        return (
                          <button
                            key={team.id}
                            type="button"
                            onClick={() => setBoardTeam(team.id)}
                            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              active
                                ? 'bg-[#141F1A] text-white font-medium border border-emerald-400/20'
                                : 'text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-200'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <Icon className="w-3.5 h-3.5 opacity-80 shrink-0 text-[#6EE7B7]" />
                              <span className="truncate">{team.label}</span>
                            </span>
                            <span className="font-mono text-[10px] tabular-nums text-neutral-500">
                              {team.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.25 }}
                  className="hidden lg:block rounded-xl bg-[#072C1E] text-white p-3.5 shadow-lg border border-emerald-400/25"
                >
                  <div className="flex items-center gap-2 text-[11px] font-medium text-[#6EE7B7]">
                    <span className="w-2 h-2 rounded-full bg-[#6EE7B7]" />
                    <span>IGNITE Live</span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-emerald-100/80">
                    9 architecture notes verified by mentors overnight. 1 capstone in review.
                  </p>
                </motion.div>
              </aside>

              {/* Right Main Board Content */}
              <div className="p-4 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/[0.07]">
                  <div className="relative flex-1 min-w-[200px] max-w-md">
                    <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={boardSearch}
                      onChange={(e) => setBoardSearch(e.target.value)}
                      placeholder="Search DSA patterns, system notes, IGNITE PRs..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#141C18] border border-white/[0.08] text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#34D399]"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-[#141C18] border border-white/[0.07]">
                      {(['Board', 'List', 'Timeline'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setBoardViewMode(mode)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                            boardViewMode === mode
                              ? 'bg-[#1F2D27] text-white'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsNewNoteOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Submit note</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-medium text-white">
                      Good morning, Builder
                    </h2>
                    <p className="text-xs text-neutral-400">
                      14 open IGNITE notes. 9 mentor-reviewed overnight, 1 ready for deploy.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToFieldNotes}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#6EE7B7] hover:underline cursor-pointer self-start sm:self-auto whitespace-nowrap"
                  >
                    <span>Browse all dispatches</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-[#121916] border border-white/[0.07] p-3.5">
                    <div className="text-[11px] text-neutral-400">Field notes</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-xl font-semibold tabular-nums text-white">
                        {heroMetricsSettled ? allArticles.length : 0}
                      </span>
                      <span className="text-[11px] font-mono text-[#6EE7B7]">Live</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#121916] border border-white/[0.07] p-3.5">
                    <div className="text-[11px] text-neutral-400">Doubt resolve</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-xl font-semibold tabular-nums text-white">
                        {heroMetricsSettled ? '18 min' : '0 min'}
                      </span>
                      <span className="text-[11px] font-mono text-[#6EE7B7]">
                        {heroMetricsSettled ? '-74%' : '-82%'}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#121916] border border-white/[0.07] p-3.5">
                    <div className="text-[11px] text-neutral-400">Auto-checked</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-xl font-semibold tabular-nums text-white">
                        {heroMetricsSettled ? '94%' : '0%'}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-400">CI tests</span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#121916] border border-white/[0.07] p-3.5">
                    <div className="text-[11px] text-neutral-400">Hiring partners</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="font-display text-xl font-semibold tabular-nums text-white">50+</span>
                      <span className="text-[11px] font-mono text-emerald-300">Active</span>
                    </div>
                  </div>
                </div>

                {/* Kanban Columns */}
                {boardViewMode === 'Board' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { key: 'triaged' as const, label: 'Triaged by Mentor' },
                      { key: 'review' as const, label: 'Code Review Queue' },
                      { key: 'published' as const, label: 'Published & Verified' },
                    ].map((col) => {
                      const items = filteredBoardArticles.filter((a) => a.boardColumn === col.key);
                      return (
                        <div
                          key={col.key}
                          className="rounded-xl bg-[#0A0F0D] border border-white/[0.06] p-3 space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs font-medium text-neutral-300 px-0.5">
                            <span>{col.label}</span>
                            <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                              {items.length}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {items.length === 0 ? (
                              <div className="rounded-lg border border-dashed border-white/10 p-4 text-center text-[11px] text-neutral-500">
                                No matching notes
                              </div>
                            ) : (
                              items.map((article) => (
                                <button
                                  key={article.id}
                                  type="button"
                                  onClick={() => setActiveArticle(article)}
                                  className="w-full text-left rounded-xl bg-[#141C18] border border-white/[0.08] hover:border-[#34D399]/60 p-3.5 transition-all cursor-pointer group"
                                >
                                  <div className="text-xs font-medium text-neutral-100 group-hover:text-[#6EE7B7] transition-colors line-clamp-2">
                                    {article.title}
                                  </div>
                                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px] font-mono">
                                    <span className="text-[#6EE7B7] bg-emerald-500/15 px-1.5 py-0.5 rounded">
                                      {article.ticketCode}
                                    </span>
                                    <span className="text-neutral-400">{article.statusTag}</span>
                                  </div>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {boardViewMode === 'List' && (
                  <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#111815]">
                    {filteredBoardArticles.map((article) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => setActiveArticle(article)}
                        className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            {article.title}
                          </div>
                          <div className="text-[11px] text-neutral-400 truncate">
                            {article.author.name} · {article.category} · {article.readTime}
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-[#6EE7B7] shrink-0">
                          Read →
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {boardViewMode === 'Timeline' && (
                  <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#0B110E] p-4">
                    {filteredBoardArticles.map((article, idx) => (
                      <button
                        key={article.id}
                        type="button"
                        onClick={() => setActiveArticle(article)}
                        className="w-full flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <span className="w-16 font-mono text-[10px] text-neutral-400 shrink-0">
                          {article.publishedAt}
                        </span>
                        <div
                          className="flex-1 h-8 rounded-lg bg-[#141C18] border border-white/[0.07] px-3 flex items-center justify-between group-hover:border-[#34D399] transition-colors"
                          style={{ marginLeft: `${(idx % 3) * 16}px` }}
                        >
                          <span className="text-xs font-medium truncate text-white">
                            {article.title}
                          </span>
                          <span className="text-[10px] font-mono text-[#6EE7B7] shrink-0 ml-2">
                            {article.ticketCode}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: WAVY TOOL ICON RIBBON                                      */}
      {/* ===================================================================== */}
      <section className="py-16 sm:py-22 overflow-hidden bg-[#0B110E] border-y border-white/[0.06]">
        <div className="max-w-3xl mx-auto text-center px-4 mb-10 space-y-3">
          <SectionKicker num="02" label="Your developer stack" />
          <h2 className="font-display text-3xl sm:text-[42px] font-medium tracking-[-0.025em] leading-[1.12] text-white">
            Works where your code already lives.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            GitHub, Discord, Google Workspace, Notion, and nine developer workflows woven into every cohort.
          </p>
        </div>

        <div
          className="space-y-4 select-none"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          }}
        >
          <div className="animate-marquee flex items-center gap-4">
            {[...integrationRow1, ...integrationRow1].map((tile, idx) => (
              <div
                key={`r1-${idx}`}
                className={`w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-2xl flex items-center justify-center shrink-0 border ${
                  tile.emerald
                    ? 'bg-[#147D53] border-[#34D399]/35 text-white shadow-lg shadow-emerald-950/50'
                    : 'bg-[#121916] border-white/[0.07] text-neutral-500'
                }`}
              >
                <BrandToolIcon name={tile.name} className="w-7 h-7" />
              </div>
            ))}
          </div>

          <div className="animate-marquee-reverse flex items-center gap-4 pl-10">
            {[...integrationRow2, ...integrationRow2].map((tile, idx) => (
              <div
                key={`r2-${idx}`}
                className={`w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-2xl flex items-center justify-center shrink-0 border ${
                  tile.emerald
                    ? 'bg-[#147D53] border-[#34D399]/35 text-white shadow-lg shadow-emerald-950/50'
                    : 'bg-[#121916] border-white/[0.07] text-neutral-500'
                }`}
              >
                <BrandToolIcon name={tile.name} className="w-7 h-7" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: SCROLL-ILLUMINATING STATEMENT + EQUALIZER METRICS          */}
      {/* ===================================================================== */}
      <section ref={statementRef} className="px-4 sm:px-6 lg:px-8 py-20 sm:py-28 max-w-5xl mx-auto">
        <div className="space-y-10">
          <SectionKicker num="03" label="Why Field Notes" />

          <h2 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-medium tracking-[-0.025em] leading-[1.24] text-white">
            <WordReveal progress={statementProgress} range={[0.0, 0.25]}>
              Doubts in{' '}
            </WordReveal>
            <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#131C18] border border-white/15 align-middle mx-1">
              <BrandToolIcon name="Slack" className="w-4 h-4 sm:w-5 sm:h-5 text-[#6EE7B7]" />
            </span>{' '}
            <WordReveal progress={statementProgress} range={[0.1, 0.35]}>
              Discord chats, code reviews in{' '}
            </WordReveal>
            <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#131C18] border border-white/15 align-middle mx-1">
              <BrandToolIcon name="GitHub" className="w-4 h-4 sm:w-5 sm:h-5 text-[#6EE7B7]" />
            </span>{' '}
            <WordReveal progress={statementProgress} range={[0.2, 0.45]}>
              GitHub, roadmaps in{' '}
            </WordReveal>
            <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#131C18] border border-white/15 align-middle mx-1">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-[#6EE7B7]" />
            </span>{' '}
            <WordReveal progress={statementProgress} range={[0.3, 0.55]}>
              four tabs. Students became the integration layer.{' '}
            </WordReveal>
            <WordReveal progress={statementProgress} range={[0.45, 0.85]}>
              TheCodeSpark hands that chaos to structured IGNITE playbooks — and gives you the proof.
            </WordReveal>
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-8 border-t border-white/[0.08]">
            {metricColumns.map((stat, idx) => (
              <div key={idx} className="space-y-3">
                <EqualizerTicks activeBars={stat.activeBars} totalBars={20} />
                <div className="font-display text-3xl sm:text-[42px] font-medium tracking-tight tabular-nums text-white">
                  <BinaryScrambleText text={stat.value} triggerKey={`${idx}-${metricPhase}`} />
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">{stat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: "WATCH ONE DOUBT UNTANGLE" 3-STEP SWITCHER                 */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-3">
            <SectionKicker num="04" label="How IGNITE works" />
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
              Watch one doubt untangle.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-xs">
            One real Monday cohort question turned into a verified production capstone pattern.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-start gap-3">
            {stepItems.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => {
                    setActiveStep(idx);
                    setStepPaused(true);
                  }}
                  className={`relative text-left rounded-2xl p-5 border transition-all cursor-pointer overflow-hidden ${
                    isActive
                      ? 'bg-[#111915] border-emerald-400/25 shadow-lg'
                      : 'bg-transparent border-white/[0.04] hover:bg-[#0D1411] opacity-60 hover:opacity-95'
                  }`}
                >
                  <div className="text-[11px] font-mono text-[#6EE7B7]">
                    <BinaryScrambleText text={step.num} triggerKey={isActive ? activeStep : 0} />
                  </div>
                  <div className="mt-1.5 font-display text-lg font-medium text-white">
                    {step.title}
                  </div>
                  {isActive && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 space-y-3"
                    >
                      <p className="text-xs text-neutral-400 leading-relaxed">{step.desc}</p>
                      <div className="inline-block px-2 py-0.5 rounded bg-emerald-500/15 text-[10px] font-mono font-medium text-[#6EE7B7]">
                        {step.badge}
                      </div>
                    </motion.div>
                  )}

                  {isActive && (
                    <motion.div
                      key={`bar-${activeStep}-${stepPaused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: stepPaused ? 0.35 : 4.4, ease: 'linear' }}
                      style={{ transformOrigin: 'left' }}
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#34D399]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/[0.08] min-h-[340px] sm:min-h-[430px] bg-[#0B120F]">
            <AnimatePresence mode="wait">
              <motion.img
                key={stepItems[activeStep].image}
                src={stepItems[activeStep].image}
                alt={stepItems[activeStep].title}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full object-cover absolute inset-0 brightness-75"
              />
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`toast-${activeStep}`}
                initial={{ opacity: 0, y: 26, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-sm rounded-xl bg-[#0A130F]/92 backdrop-blur-md border border-emerald-400/25 p-3.5 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-white">
                    {stepItems[activeStep].toastAuthor}
                  </span>
                  <span className="font-mono text-[#6EE7B7]">
                    {stepItems[activeStep].toastRole}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-300 leading-snug">
                  {stepItems[activeStep].toastText}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 5: "GUIDES FOR THE BUSYWORK" DARK BENTO                       */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-3">
            <SectionKicker num="05" label="IGNITE Ecosystem" />
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
              Playbooks for the <span className="text-neutral-500">busywork.</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-xs">
            Eliminate tutorial guesswork. Ship real engineering systems every week.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left Wide Card with Dark 3D Cables + IGNITE Chat Card */}
          <div className="lg:col-span-2 relative rounded-2xl bg-[#0F1713] border border-white/[0.08] p-6 sm:p-8 flex flex-col justify-between min-h-[360px] overflow-hidden">
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 600 360"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="cableDark1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1A2922" />
                  <stop offset="50%" stopColor="#12211B" />
                  <stop offset="100%" stopColor="#0B1410" />
                </linearGradient>
                <linearGradient id="cableDark2" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#101C17" />
                  <stop offset="60%" stopColor="#193328" />
                  <stop offset="100%" stopColor="#0E1A15" />
                </linearGradient>
              </defs>
              <path
                d="M-30 280 C 110 250, 170 70, 340 115 C 485 155, 520 35, 640 10"
                stroke="url(#cableDark1)"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M-10 340 C 175 215, 255 275, 425 145 C 510 65, 565 110, 640 85"
                stroke="url(#cableDark2)"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M120 370 C 200 180, 310 175, 410 290"
                stroke="url(#cableDark1)"
                strokeWidth="9"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <span className="px-2.5 py-1 rounded-md bg-[#16221D] border border-white/[0.08] text-[11px] font-medium text-emerald-200">
                Cohort Triage
              </span>

              <div className="rounded-xl bg-[#0A100E] border border-white/[0.1] p-4 shadow-2xl max-w-md w-full space-y-3">
                <div className="text-[11px] font-mono text-neutral-400">
                  #ignite-2-discord · <BinaryScrambleText text="11:14" />
                </div>
                <p className="text-xs font-medium text-neutral-100 leading-relaxed">
                  hey @mentor can someone review the Redis queue + MERN auth PR? Cohort demo is Fri
                </p>
                <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-white/[0.07] text-[10px]">
                  <div className="px-2 py-1.5 rounded bg-[#141D19]">
                    <div className="text-neutral-500">Intent</div>
                    <div className="font-medium text-white mt-0.5">Code Review</div>
                  </div>
                  <div className="px-2 py-1.5 rounded bg-[#141D19]">
                    <div className="text-neutral-500">Mentor</div>
                    <div className="font-medium text-[#6EE7B7] mt-0.5">Rohit Sir</div>
                  </div>
                  <div className="px-2 py-1.5 rounded bg-[#141D19]">
                    <div className="text-neutral-500">Track</div>
                    <div className="font-medium text-white mt-0.5">Full Stack</div>
                  </div>
                  <div className="px-2 py-1.5 rounded bg-[#141D19]">
                    <div className="text-neutral-500">Demo</div>
                    <div className="font-medium text-white mt-0.5">Friday</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-medium text-white">
                  Smart cohort routing
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Captures intent, module, and blocker — then assigns the right mentor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(BLOG_ARTICLES[0])}
                className="px-4 py-2 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Read teardown
              </button>
            </div>
          </div>

          {/* Right Dark Emerald Orbital Card */}
          <div className="rounded-2xl bg-[#072C1E] text-white p-6 sm:p-8 flex flex-col justify-between min-h-[360px] relative overflow-hidden border border-emerald-400/20">
            <div className="flex items-center justify-between text-xs text-emerald-200/80 relative z-10">
              <span>IGNITE Roadmap</span>
              <span className="font-mono tabular-nums">{sixTracks[activeTrackIndex].tag}</span>
            </div>

            <div className="my-4 space-y-2 relative z-10">
              <h3 className="font-display text-2xl sm:text-[28px] font-medium leading-tight">
                Six tracks. One straight line.
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100/80">
                {sixTracks[activeTrackIndex].name} — {sixTracks[activeTrackIndex].summary}
              </p>
            </div>

            <div className="relative h-32 w-full">
              <svg viewBox="0 0 300 130" className="w-full h-full overflow-visible" aria-hidden="true">
                <path
                  d="M 20 108 L 220 108 Q 266 108 266 62 L 266 10"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.5"
                />
                {orbitalDots.map((dot, idx) => {
                  const isActive = activeTrackIndex === idx;
                  return (
                    <g
                      key={idx}
                      onClick={() => setActiveTrackIndex(idx)}
                      className="cursor-pointer"
                    >
                      {isActive && (
                        <circle
                          cx={dot.cx}
                          cy={dot.cy}
                          r="11"
                          fill="rgba(110, 231, 183, 0.32)"
                        />
                      )}
                      <circle
                        cx={dot.cx}
                        cy={dot.cy}
                        r={isActive ? 5 : 3.5}
                        fill={isActive ? '#6EE7B7' : '#1E5B45'}
                        stroke="#FFFFFF"
                        strokeWidth={isActive ? 1.5 : 0.8}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom 3 Dark Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
          <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] p-6 flex flex-col justify-between space-y-5">
            <div className="rounded-xl bg-[#090E0C] border border-white/[0.07] p-4 font-mono text-[11px] leading-relaxed text-neutral-300 space-y-1">
              <div><span className="text-neutral-500">rule</span>  capstone.ready_for_drive</div>
              <div><span className="text-neutral-500">if</span>    unit_tests == 100%</div>
              <div><span className="text-neutral-500">and</span>   mentor_review == pass</div>
              <div><span className="text-neutral-500">then</span>  unlock_referrals</div>
              <div><span className="text-neutral-500">else</span>  pair_debug @discord</div>
            </div>
            <div>
              <h4 className="font-display text-base font-medium text-white">
                Policy-based code reviews
              </h4>
              <p className="text-xs text-neutral-400 mt-1">Clear engineering bar before every placement drive.</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="rounded-xl bg-[#141D19] border border-white/[0.06] p-3 text-xs">
                <div className="text-neutral-100 font-medium">
                  Hi Akash, PR #2291 needs two edge-case tests.
                </div>
                <div className="text-[10px] font-mono text-neutral-500 mt-0.5">Day 1 · 09:00</div>
              </div>
              <div className="rounded-xl bg-[#141D19] border border-white/[0.06] p-3 text-xs">
                <div className="text-neutral-100 font-medium">
                  Reminder before tonight’s 8:30 PM live lab.
                </div>
                <div className="text-[10px] font-mono text-neutral-500 mt-0.5">Day 2 · 09:00</div>
              </div>
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-xs flex items-center justify-between">
                <span className="font-medium text-[#6EE7B7]">Merged by Nirved Sir · 14:02</span>
                <CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" />
              </div>
            </div>
            <div>
              <h4 className="font-display text-base font-medium text-white">
                Automatic mentor follow-ups
              </h4>
              <p className="text-xs text-neutral-400 mt-1">Consistent accountability until your build ships.</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="rounded-xl bg-[#141D19]/70 border border-white/[0.05] px-3 py-2 text-[11px] text-neutral-500 truncate">
                Deploy IGNITE 2.0 capstone directly to main — Needs sign-off
              </div>
              <div className="rounded-xl bg-[#141D19] border border-white/[0.1] p-4 space-y-3">
                <div className="text-[10px] font-mono text-amber-400">Needs mentor OK</div>
                <div className="text-xs font-medium text-white">
                  Approve production deploy for IGNITE-2291
                </div>
                <div className="text-[10px] text-neutral-400">Rohit Kashyap · Founder & Architect</div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setHumanLoopState('approved')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      humanLoopState === 'approved'
                        ? 'bg-[#6EE7B7] text-[#041A11]'
                        : 'bg-[#147D53] text-white hover:bg-[#199463]'
                    }`}
                  >
                    {humanLoopState === 'approved' ? 'Approved' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHumanLoopState('declined')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      humanLoopState === 'declined'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-transparent border-white/15 text-neutral-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    {humanLoopState === 'declined' ? 'Changes sent' : 'Request fix'}
                  </button>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-display text-base font-medium text-white">
                Mentor in the loop
              </h4>
              <p className="text-xs text-neutral-400 mt-1">Real human architecture sign-offs where they count.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/[0.07] flex items-center justify-between">
          <EqualizerTicks activeBars={8} totalBars={24} />
          <button
            type="button"
            onClick={scrollToFieldNotes}
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-[#6EE7B7] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>See all field notes</span>
            <span className="w-7 h-7 rounded-full bg-[#147D53] text-white flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 6: "RECEIPTS, NOT HYPE" BINARY CAROUSEL                       */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="space-y-3">
            <SectionKicker num="06" label="Alumni Outcomes" />
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
              Receipts, not <span className="text-neutral-500">testimonials.</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-xs">
            Real IGNITE & MERN-15 alumni shipping production code at Walmart, TCS, and Wipro.
          </p>
        </div>

        <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-4 min-h-[290px] sm:min-h-[340px] p-4">
            <BinaryImageReveal
              src={currentReceipt.portrait}
              alt={currentReceipt.author}
              revealKey={currentReceipt.id}
              badgeText={currentReceipt.companyBadge}
              className="w-full h-full rounded-xl min-h-[260px]"
            />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between border-y lg:border-y-0 lg:border-x border-white/[0.07]">
            <div className="space-y-4">
              <div className="text-2xl font-serif text-[#6EE7B7] leading-none">“</div>
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={currentReceipt.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="font-display text-lg sm:text-xl font-normal leading-relaxed text-neutral-100"
                >
                  {currentReceipt.quote}
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex items-end justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-white">{currentReceipt.author}</div>
                <div className="text-xs text-neutral-400">{currentReceipt.role}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const found = BLOG_ARTICLES.find((a) => a.id === currentReceipt.articleId);
                  if (found) setActiveArticle(found);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6EE7B7] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Read the note</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col divide-y divide-white/[0.07]">
            <div className="flex-1 p-6 flex flex-col justify-center">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="text-sm font-mono text-neutral-500 line-through tabular-nums">
                  {currentReceipt.beforeMetric}
                </span>
                <span className="font-display text-3xl sm:text-4xl font-medium text-white tabular-nums">
                  <BinaryScrambleText
                    text={currentReceipt.afterMetric}
                    triggerKey={currentReceipt.id}
                  />
                </span>
              </div>
              <div className="mt-2 text-xs text-neutral-400">{currentReceipt.metricLabel}</div>
            </div>

            <div className="flex-1 p-6 flex flex-col justify-center">
              <div className="font-display text-3xl sm:text-4xl font-medium text-[#6EE7B7] tabular-nums">
                <BinaryScrambleText
                  text={currentReceipt.impactValue}
                  triggerKey={`${currentReceipt.id}-impact`}
                />
              </div>
              <div className="mt-2 text-xs text-neutral-400">{currentReceipt.impactLabel}</div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <EqualizerTicks activeBars={12} totalBars={24} />
          <div className="flex items-center gap-2">
            {READER_RECEIPTS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveReceiptIndex(idx)}
                aria-label={`View receipt from ${r.author}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeReceiptIndex === idx ? 'w-7 bg-[#6EE7B7]' : 'w-2 bg-white/20'
                }`}
              />
            ))}
            <button
              type="button"
              onClick={() =>
                setActiveReceiptIndex((prev) => (prev + 1) % READER_RECEIPTS.length)
              }
              className="ml-2 inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-[#6EE7B7] cursor-pointer whitespace-nowrap"
            >
              <span>Next alumni story</span>
              <span className="w-7 h-7 rounded-full bg-[#147D53] text-white flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 7: RADIAL BEZIER CONNECTOR HUB                                */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <SectionKicker num="07" label="Code Studio Stack" />
          <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
            Built on the tools you ship with.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            GitHub, Discord, VS Code, and cloud pipelines practiced hands-on across Lucknow Campus & Live Online.
          </p>
        </div>

        <div className="relative rounded-3xl bg-[#0F1713] border border-white/[0.08] p-6 sm:p-10 overflow-hidden">
          <div className="hidden md:block relative h-[340px] w-full">
            <svg
              viewBox="0 0 1000 340"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {leftHubNodes.map((node, idx) => {
                const startX = idx % 2 === 0 ? 140 : 265;
                const startY = Math.floor(idx / 2) * 105 + 65;
                const active = activeHubNode === node.label;
                const d = `M ${startX} ${startY} C ${startX + 120} ${startY}, 395 170, 450 170`;
                return (
                  <g key={`l-${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={active ? '#6EE7B7' : 'rgba(255,255,255,0.12)'}
                      strokeWidth={active ? 2 : 1.3}
                    />
                    <motion.circle
                      r={active ? 3.5 : 2.2}
                      fill="#6EE7B7"
                      initial={{ offsetDistance: '0%' }}
                      animate={{ offsetDistance: '100%' }}
                      transition={{
                        duration: 2.2 + (idx % 3) * 0.4,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: idx * 0.3,
                      }}
                      style={{ offsetPath: `path("${d}")` }}
                    />
                  </g>
                );
              })}

              {rightHubNodes.map((node, idx) => {
                const startX = idx % 2 === 0 ? 735 : 860;
                const startY = Math.floor(idx / 2) * 105 + 65;
                const active = activeHubNode === node.label;
                const d = `M ${startX} ${startY} C ${startX - 120} ${startY}, 605 170, 550 170`;
                return (
                  <g key={`r-${idx}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={active ? '#6EE7B7' : 'rgba(255,255,255,0.12)'}
                      strokeWidth={active ? 2 : 1.3}
                    />
                    <motion.circle
                      r={active ? 3.5 : 2.2}
                      fill="#6EE7B7"
                      initial={{ offsetDistance: '0%' }}
                      animate={{ offsetDistance: '100%' }}
                      transition={{
                        duration: 2.2 + (idx % 3) * 0.4,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: idx * 0.35,
                      }}
                      style={{ offsetPath: `path("${d}")` }}
                    />
                  </g>
                );
              })}
            </svg>

            {leftHubNodes.map((node, idx) => {
              const active = activeHubNode === node.label;
              return (
                <button
                  key={`left-${idx}`}
                  type="button"
                  onClick={() => setActiveHubNode(node.label)}
                  style={{ left: node.x, top: node.y }}
                  title={node.label}
                  aria-label={node.label}
                  className={`absolute w-16 h-16 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
                    node.emerald
                      ? 'bg-[#147D53] text-white border-[#34D399]/35 shadow-lg'
                      : 'bg-[#151E1A] text-neutral-400 border-white/[0.08]'
                  } ${active ? 'ring-2 ring-[#6EE7B7] ring-offset-2 ring-offset-[#0F1713] scale-105' : 'hover:scale-105'}`}
                >
                  <BrandToolIcon name={node.label} className="w-6 h-6" />
                </button>
              );
            })}

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <motion.div
                animate={{
                  boxShadow: [
                    '0 18px 45px -10px rgba(20,125,83,0.45)',
                    '0 22px 60px -8px rgba(110,231,183,0.5)',
                    '0 18px 45px -10px rgba(20,125,83,0.45)',
                  ],
                }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-24 h-24 rounded-2xl bg-[#072C1E] text-[#6EE7B7] border border-[#6EE7B7]/35 flex items-center justify-center"
              >
                <BrandToolIcon name="Wave" className="w-9 h-9" />
              </motion.div>
            </div>

            {rightHubNodes.map((node, idx) => {
              const active = activeHubNode === node.label;
              return (
                <button
                  key={`right-${idx}`}
                  type="button"
                  onClick={() => setActiveHubNode(node.label)}
                  style={{ left: node.x, top: node.y }}
                  title={node.label}
                  aria-label={node.label}
                  className={`absolute w-16 h-16 rounded-2xl flex items-center justify-center border transition-all cursor-pointer ${
                    node.emerald
                      ? 'bg-[#147D53] text-white border-[#34D399]/35 shadow-lg'
                      : 'bg-[#151E1A] text-neutral-400 border-white/[0.08]'
                  } ${active ? 'ring-2 ring-[#6EE7B7] ring-offset-2 ring-offset-[#0F1713] scale-105' : 'hover:scale-105'}`}
                >
                  <BrandToolIcon name={node.label} className="w-6 h-6" />
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-2.5 md:hidden mb-6">
            {[...leftHubNodes, ...rightHubNodes].map((node, idx) => {
              const active = activeHubNode === node.label;
              return (
                <button
                  key={`m-${idx}`}
                  type="button"
                  onClick={() => setActiveHubNode(node.label)}
                  className={`p-3 rounded-xl flex items-center justify-center border cursor-pointer ${
                    active ? 'bg-[#147D53] text-white border-[#34D399]' : 'bg-[#141C18] text-neutral-300 border-white/10'
                  }`}
                >
                  <BrandToolIcon name={node.label} className="w-5 h-5" />
                </button>
              );
            })}
          </div>

          {/* 3 Dark Interactive Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6 pt-8 border-t border-white/[0.07]">
            <div className="rounded-xl bg-[#0A100D] border border-white/[0.07] p-5 space-y-4">
              <div className="rounded-lg bg-[#121A16] border border-white/[0.07] p-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span className="font-medium text-white">{activeHubNode}</span>
                  <span>Live Sync</span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.06]">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" />
                    Connected
                  </span>
                  <span className="font-mono text-[11px] text-[#6EE7B7] tabular-nums">1:48</span>
                </div>
              </div>
              <div>
                <h4 className="font-display text-base font-medium text-white">Live lab onboarding</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Start Day 1 inside our Lucknow campus or live Discord cohort workspace.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0A100D] border border-white/[0.07] p-5 space-y-4">
              <div className="space-y-2">
                {[
                  { key: 'readRequests' as const, label: '24/7 Discord doubts' },
                  { key: 'postUpdates' as const, label: 'Automated PR checks' },
                  { key: 'deleteMessages' as const, label: 'Mock interview alerts' },
                ].map((toggle) => {
                  const enabled = scopedPermissions[toggle.key];
                  return (
                    <button
                      key={toggle.key}
                      type="button"
                      onClick={() =>
                        setScopedPermissions((prev) => ({ ...prev, [toggle.key]: !prev[toggle.key] }))
                      }
                      className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#121A16] border border-white/[0.07] text-xs text-neutral-200 cursor-pointer"
                    >
                      <span>{toggle.label}</span>
                      <span
                        className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center ${
                          enabled ? 'bg-[#147D53] justify-end' : 'bg-white/15 justify-start'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
                      </span>
                    </button>
                  );
                })}
              </div>
              <div>
                <h4 className="font-display text-base font-medium text-white">Scoped cohort habits</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Structured weekly sprints, PR reviews, and mock drives built in.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#0A100D] border border-white/[0.07] p-5 space-y-4">
              <div className="rounded-lg bg-[#072C1E] text-emerald-100 p-3 font-mono text-[10.5px] leading-relaxed relative border border-emerald-400/20">
                <button
                  type="button"
                  onClick={() =>
                    handleCopySnippet(
                      `POST /v1/ignite/submissions { "cohort": "IGNITE 2.0", "track": "MERN + GenAI" }`
                    )
                  }
                  className="absolute top-2 right-2 p-1 rounded bg-white/10 hover:bg-white/20 text-emerald-200 cursor-pointer"
                  aria-label="Copy snippet"
                >
                  {snippetCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>
                <div className="text-[#6EE7B7]">POST /v1/ignite/submissions</div>
                <div>{`{ "cohort": "IGNITE 2.0",`}</div>
                <div>{`  "track": "MERN + GenAI" }`}</div>
                <div className="text-[#6EE7B7]/85">→ review.approved ✓</div>
              </div>
              <div>
                <h4 className="font-display text-base font-medium text-white">Open API & Labs</h4>
                <p className="text-xs text-neutral-400 mt-1">
                  Real webhook labs and production REST contracts from week two.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-white/[0.07] flex items-center justify-between">
            <EqualizerTicks activeBars={9} totalBars={24} />
            <button
              type="button"
              onClick={onExploreCourses}
              className="inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-[#6EE7B7] cursor-pointer whitespace-nowrap"
            >
              <span>Explore full curriculum</span>
              <span className="w-7 h-7 rounded-full bg-[#147D53] text-white flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 8: PROOF STATS + VERIFIED COHORT RECEIPT CARD                 */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <SectionKicker num="08" label="Proof" />
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
              Thank you for shipping cleanly.
            </h2>
            <p className="text-sm text-neutral-400">
              Every IGNITE cohort ends with deployed software, verified credentials, and real placement momentum.
            </p>

            <div className="grid grid-cols-2 gap-6 pt-4">
              <div>
                <div className="font-display text-3xl font-medium tabular-nums text-white">
                  <BinaryScrambleText text={metricPhase === 0 ? '1,181' : '1,284'} triggerKey={metricPhase} />
                </div>
                <div className="text-xs text-neutral-400 mt-1">capstones shipped live</div>
              </div>
              <div>
                <div className="font-display text-3xl font-medium tabular-nums text-white">
                  <BinaryScrambleText text={metricPhase === 0 ? '1,000+' : '1,400+'} triggerKey={metricPhase} />
                </div>
                <div className="text-xs text-neutral-400 mt-1">DSA & system problems solved</div>
              </div>
              <div>
                <div className="font-display text-3xl font-medium tabular-nums text-[#6EE7B7]">
                  <BinaryScrambleText text={metricPhase === 0 ? '94%' : '97%'} triggerKey={metricPhase} />
                </div>
                <div className="text-xs text-neutral-400 mt-1">mentor doubt completion</div>
              </div>
              <div>
                <div className="font-display text-3xl font-medium tabular-nums text-white">50+</div>
                <div className="text-xs text-neutral-400 mt-1">hiring partner companies</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <motion.div
              whileHover={{ y: -4, rotate: 0 }}
              initial={{ rotate: 1.5 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-md rounded-2xl bg-[#0F1713] border border-white/[0.1] shadow-2xl p-6 sm:p-8 space-y-8"
            >
              <div className="text-xs font-mono text-neutral-400 pb-4 border-b border-white/[0.07]">
                To: TheCodeSpark IGNITE Cohort — Q4 2026
              </div>
              <p className="font-display text-lg sm:text-xl font-normal leading-relaxed text-white">
                This quarter our learners shipped 1,284 production builds and reclaimed 312+ hours from tutorial guesswork. Zero rote copying.
              </p>
              <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-[#147D53] text-white flex items-center justify-center font-bold text-xs">
                    CS
                  </span>
                  <div>
                    <div className="text-xs font-medium text-white">TheCodeSpark Placement Cell</div>
                    <div className="text-[11px] text-neutral-400">Lucknow Campus & Live Online</div>
                  </div>
                </div>
                <div className="w-16 h-16 rounded-full border border-[#6EE7B7]/40 flex flex-col items-center justify-center text-center p-1">
                  <span className="text-[8px] font-mono font-bold text-[#6EE7B7] tracking-wider">
                    VERIFIED
                  </span>
                  <span className="text-[8px] font-mono text-neutral-400">Q4 · 2026</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 9: FOREST CANOPY + 3 COHORT PASS CARDS                        */}
      {/* ===================================================================== */}
      <section className="relative py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[380px] sm:h-[420px] overflow-hidden">
          <img
            src={BLOG_MEDIA.emeraldForest}
            alt="Misty evergreen forest backdrop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#041810]/70 via-[#041810]/85 to-[#070B09]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-4 text-white mb-10">
            <div className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white">
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-400/20 text-[#6EE7B7] font-mono text-[10px]">09</span>
              <span>Cohorts & Access</span>
            </div>
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em]">
              Start free. Join IGNITE when ready.
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80">
              Open engineering field notes for everyone, plus live mentor-led IGNITE programs.
            </p>

            <div className="inline-flex items-center p-1 rounded-xl bg-black/45 backdrop-blur-md border border-white/15 mt-2">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-[#6EE7B7] text-[#041A11]'
                    : 'text-emerald-100/80 hover:text-white'
                }`}
              >
                IGNITE 1.0
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  billingCycle === 'yearly'
                    ? 'bg-[#6EE7B7] text-[#041A11]'
                    : 'text-emerald-100/80 hover:text-white'
                }`}
              >
                IGNITE 2.0 · 8 Mo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] p-6 sm:p-7 shadow-xl flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-xs font-medium text-neutral-400">Open Field Notes</div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-medium tabular-nums text-white">₹0</span>
                  <span className="text-xs text-neutral-400">/ open access</span>
                </div>
                <p className="text-xs text-neutral-400">
                  For self-paced learners reading our weekly system design notes and DSA sheets.
                </p>
                <button
                  type="button"
                  onClick={scrollToFieldNotes}
                  className="w-full py-2.5 rounded-lg bg-[#17221D] hover:bg-[#1E2E27] text-xs font-medium text-white border border-white/[0.08] transition-colors cursor-pointer"
                >
                  Read notes free
                </button>
              </div>
              <ul className="space-y-2.5 pt-4 border-t border-white/[0.07] text-xs text-neutral-300">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Weekly Mentor Field Notes</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> 14 Core DSA Pattern Guides</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Production Code Snippets</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Discord Community Access</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-[#072C1E] text-white border border-[#6EE7B7]/30 p-6 sm:p-7 shadow-2xl flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-emerald-200">
                  <span>{billingCycle === 'monthly' ? 'IGNITE 1.0 Live' : 'IGNITE 2.0 Master'}</span>
                  <span className="px-2 py-0.5 rounded bg-white/10 font-mono text-[10px] text-[#6EE7B7]">
                    <BinaryScrambleText text="50% OFF" />
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-medium tabular-nums">
                    {billingCycle === 'monthly' ? '₹5,999' : '₹7,999'}
                  </span>
                  <span className="text-xs text-emerald-200/80">
                    {billingCycle === 'monthly' ? '/ 20 weeks' : '/ 8 months'}
                  </span>
                </div>
                <p className="text-xs text-emerald-100/80">
                  Full Stack + GenAI, Java & DSA, Cloud DevOps & System Design with 1-on-1 mentorship.
                </p>
                <button
                  type="button"
                  onClick={onExploreCourses}
                  className="w-full py-2.5 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Explore IGNITE Cohort
                </button>
              </div>
              <ul className="space-y-2.5 pt-4 border-t border-white/15 text-xs text-emerald-50/90">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> 260+ Hours Live Interactive Classes</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> 4–6 Production Capstones</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> 50+ Hiring Partner Referrals</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Hinglish + Mock Interview Prep</li>
              </ul>
            </div>

            <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] p-6 sm:p-7 shadow-xl flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-xs font-medium text-neutral-400">Lucknow Campus & Teams</div>
                <div className="font-display text-4xl font-medium text-white">Offline / EMI</div>
                <p className="text-xs text-neutral-400">
                  In-person Indrapuri / Gomti Nagar tech labs with physical desk mentorship & zero-cost EMI.
                </p>
                <button
                  type="button"
                  onClick={onRequestCallback}
                  className="w-full py-2.5 rounded-lg bg-[#17221D] hover:bg-[#1E2E27] text-xs font-medium text-white border border-white/[0.08] transition-colors cursor-pointer"
                >
                  Talk to a Mentor
                </button>
              </div>
              <ul className="space-y-2.5 pt-4 border-t border-white/[0.07] text-xs text-neutral-300">
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Dedicated Campus Computer Labs</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Focused 1:10 Mentor Ratio</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Offline + Online Hybrid Backup</li>
                <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Verified Industry Certificate</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> Zero-cost EMI available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> 100% placement cell guidance
            </span>
            <button
              type="button"
              onClick={onExploreCourses}
              className="inline-flex items-center gap-1 font-medium text-white hover:text-[#6EE7B7] cursor-pointer"
            >
              <span>Compare all batches</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 10: "FROM THE FIELD NOTES" FILTERABLE DARK GRID               */}
      {/* ===================================================================== */}
      <section ref={fieldNotesRef} className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-3">
            <SectionKicker num="10" label="1101 0100" />
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
              From the field notes.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-xs">
            Engineering teardowns, DSA patterns, and placement blueprints from TheCodeSpark mentors.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-4 mb-6">
          {BLOG_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6EE7B7] text-[#041A11]'
                    : 'bg-[#0F1713] border border-white/[0.08] text-neutral-300 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGridArticles.map((article) => (
            <article
              key={article.id}
              onClick={() => setActiveArticle(article)}
              className="group rounded-2xl bg-[#0F1713] border border-white/[0.08] hover:border-[#34D399]/50 p-4 flex flex-col justify-between transition-all cursor-pointer hover:shadow-xl hover:shadow-emerald-950/30"
            >
              <div>
                <BinaryImageReveal
                  src={article.coverImage}
                  alt={article.title}
                  revealKey={`${selectedCategory}-${article.id}`}
                  className="w-full aspect-[16/10] rounded-xl mb-4"
                  imgClassName="grayscale group-hover:grayscale-0 transition-all duration-500"
                />

                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span className="text-[#6EE7B7] font-medium">{article.category}</span>
                  <span className="font-mono tabular-nums">{article.readTime}</span>
                </div>

                <h3 className="mt-2 font-display text-lg font-medium leading-snug text-white group-hover:text-[#6EE7B7] transition-colors">
                  {article.title}
                </h3>
              </div>

              <div className="mt-5 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-200 group-hover:translate-x-0.5 transition-transform">
                  <span>Read article</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6EE7B7]" />
                </span>
                <span className="text-[11px] text-neutral-500">{article.author.name}</span>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 pt-4 border-t border-white/[0.07] flex items-center justify-between">
          <EqualizerTicks activeBars={10} totalBars={24} />
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-200 hover:text-[#6EE7B7] cursor-pointer whitespace-nowrap"
          >
            <span>All field notes</span>
            <span className="w-7 h-7 rounded-full bg-[#147D53] text-white flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 11: FAQ + DARK FOREST CTA BANNER + WATERMARK FOOTER           */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-6 lg:px-8 pt-12 pb-16 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <SectionKicker num="11" label="FAQ" />
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.025em] text-white">
              Questions, answered.
            </h2>

            <div className="rounded-2xl bg-[#0F1713] border border-white/[0.08] p-5 space-y-4">
              <div>
                <div className="text-sm font-medium text-white">Still have a question?</div>
                <p className="text-xs text-neutral-400 mt-1">
                  Talk directly with an engineering mentor from our Lucknow campus team — no sales scripts.
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <div className="flex -space-x-2">
                  {[
                    '/assets/aistudio/rohit_kashyap_ceo_portrait.png',
                    '/assets/aistudio/faculty_aadhya.png',
                    '/assets/aistudio/faculty_nirved_kumar.png',
                  ].map((avatar, i) => (
                    <img
                      key={i}
                      src={avatar}
                      alt="TheCodeSpark Mentor"
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border-2 border-[#0F1713]"
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={onRequestCallback}
                  className="px-4 py-2 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Request Callback
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {BLOG_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-[#0F1713] border border-white/[0.08] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-display text-sm sm:text-base font-medium text-white">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-[#6EE7B7] shrink-0" />
                    ) : (
                      <Plus className="w-4 h-4 text-neutral-400 shrink-0" />
                    )}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-4 text-xs sm:text-sm text-neutral-400 leading-relaxed border-t border-white/[0.06] pt-3">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dark Forest Rounded CTA Banner */}
        <div className="mt-16 relative rounded-3xl overflow-hidden border border-white/10 min-h-[310px] flex items-center justify-center text-center p-8 sm:p-16">
          <img
            src={BLOG_MEDIA.emeraldForest}
            alt="Forest canopy CTA backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#041810]/75" />

          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 -rotate-3 opacity-25 pointer-events-none whitespace-nowrap overflow-hidden font-mono text-xs text-emerald-100"
          >
            <div className="animate-marquee">
              Filed IGNITE-2291 · System Design Lab verified ✓ Placed at Walmart &amp; TCS ✓ MERN-15 Production Deploy ✓ Filed NOTE-2291 ✓
            </div>
          </div>

          <div className="relative z-10 max-w-xl mx-auto space-y-5 text-white">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-medium">
              <span>Ready when you are</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.03em]">
              Untangle your tech career <span className="text-[#6EE7B7]">this week.</span>
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/80">
              Join our next IGNITE cohort in Lucknow or live online. Build real systems, crack real interviews.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreCourses}
                className="px-5 py-2.5 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Cohorts
              </button>
              <button
                type="button"
                onClick={onRequestCallback}
                className="px-5 py-2.5 rounded-lg bg-[#0B120F] hover:bg-[#072C1E] text-white border border-white/20 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Talk to Mentor
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* DARK FOOTER BAND WITH SUBTLE GIANT WATERMARK                          */}
      {/* ===================================================================== */}
      <footer className="bg-[#090E0C] border-t border-white/[0.07] pt-12 pb-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-[#147D53] text-white flex items-center justify-center">
                  <BrandToolIcon name="Wave" className="w-4 h-4" />
                </span>
                <span className="font-display text-base font-semibold text-white">
                  TheCodeSpark
                </span>
              </div>
              <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
                Engineering field notes, IGNITE cohort playbooks, and placement-ready systems from Lucknow Campus &amp; Live Online.
              </p>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <div className="font-medium text-white">Programs</div>
              <ul className="space-y-2 text-neutral-400">
                <li><button type="button" onClick={() => onNavigatePage?.('courses')} className="hover:text-white cursor-pointer">IGNITE Courses</button></li>
                <li><button type="button" onClick={() => onNavigatePage?.('bootcamp')} className="hover:text-white cursor-pointer">Intensive Training</button></li>
                <li><button type="button" onClick={() => onNavigatePage?.('classroom')} className="hover:text-white cursor-pointer">Code Studio</button></li>
                <li><button type="button" onClick={() => onNavigatePage?.('offline')} className="hover:text-white cursor-pointer">Lucknow Campus</button></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <div className="font-medium text-white">Company</div>
              <ul className="space-y-2 text-neutral-400">
                <li><button type="button" onClick={() => onNavigatePage?.('home')} className="hover:text-white cursor-pointer">Home</button></li>
                <li><button type="button" onClick={() => onNavigatePage?.('projects')} className="hover:text-white cursor-pointer">Projects</button></li>
                <li><button type="button" onClick={() => onNavigatePage?.('career')} className="hover:text-white cursor-pointer">Careers</button></li>
                <li><button type="button" onClick={onRequestCallback} className="hover:text-white cursor-pointer">Contact</button></li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <div className="text-xs font-mono text-neutral-400">Field notes, monthly</div>
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex items-center gap-2"
              >
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterStatus !== 'idle') setNewsletterStatus('idle');
                  }}
                  placeholder="builder@thecodespark.in"
                  className="flex-1 px-3 py-2 rounded-lg bg-white/[0.05] backdrop-blur-md border border-white/[0.14] text-xs text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#34D399]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Subscribe
                </button>
              </form>
              <p className="text-[11px] text-neutral-500">
                {newsletterStatus === 'error' ? (
                  <span className="text-red-400">Please enter a valid email address.</span>
                ) : newsletterStatus === 'subscribed' ? (
                  <span className="text-[#6EE7B7] font-medium">Subscribed! Monthly dispatch queued.</span>
                ) : (
                  'One curated engineering digest a month. Zero spam.'
                )}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#6EE7B7]" />
              Lucknow Campus &amp; Live Cohorts · Admissions Open
            </span>
            <span>© 2026 TheCodeSpark Technologies Private Limited. All rights reserved.</span>
          </div>

          <div className="pt-2 select-none overflow-hidden text-center">
            <div className="font-display font-semibold tracking-[-0.04em] leading-[0.88] text-[13.5vw] sm:text-[116px] lg:text-[156px] text-[#141D19]">
              TheCodeSpark
            </div>
          </div>
        </div>
      </footer>

      {/* ===================================================================== */}
      {/* MODAL 1: DARK ARTICLE READER MODAL                                    */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {activeArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveArticle(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0D1411] border border-white/[0.12] shadow-2xl text-neutral-100"
            >
              <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-[#0D1411]/95 backdrop-blur-md border-b border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-400 hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Field Notes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Close article reader"
                  className="w-8 h-8 rounded-full bg-white/[0.07] flex items-center justify-center text-neutral-300 hover:bg-white/[0.14] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                    <span className="font-medium text-[#6EE7B7]">{activeArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeArticle.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activeArticle.readTime}
                    </span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-white">
                    {activeArticle.title}
                  </h2>

                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={activeArticle.author.avatar}
                      alt={activeArticle.author.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-white/15"
                    />
                    <div>
                      <div className="text-xs font-medium text-white">
                        {activeArticle.author.name}
                      </div>
                      <div className="text-[11px] text-neutral-400">
                        {activeArticle.author.role}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden border border-white/[0.08] aspect-[16/9]">
                  <img
                    src={activeArticle.coverImage}
                    alt={activeArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-6">
                  {activeArticle.sections.map((sec, idx) => (
                    <div key={idx} className="space-y-3">
                      <h3 className="font-display text-lg sm:text-xl font-medium text-white">
                        {sec.heading}
                      </h3>
                      {sec.paragraphs.map((p, pIdx) => (
                        <p key={pIdx} className="text-sm leading-relaxed text-neutral-300">
                          {p}
                        </p>
                      ))}
                      {sec.codeSnippet && (
                        <div className="rounded-xl bg-[#072C1E] text-emerald-50 p-4 font-mono text-xs overflow-x-auto relative border border-emerald-400/20">
                          <button
                            type="button"
                            onClick={() => handleCopySnippet(sec.codeSnippet!.code, true)}
                            className="absolute top-3 right-3 px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[10px] text-emerald-200 inline-flex items-center gap-1 cursor-pointer"
                          >
                            {articleCodeCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{articleCodeCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                          <pre className="leading-relaxed">{sec.codeSnippet.code}</pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-[#121A16] border border-white/[0.08] p-5 space-y-2.5">
                  <div className="text-xs font-medium text-white">Key takeaways</div>
                  <ul className="space-y-2">
                    {activeArticle.keyTakeaways.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-neutral-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7] shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-neutral-400">
                    Want to build production systems like this live with mentors?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveArticle(null);
                        onExploreCourses();
                      }}
                      className="px-4 py-2 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      View Cohorts
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveArticle(null);
                        onRequestCallback();
                      }}
                      className="px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-white hover:bg-white/[0.06] cursor-pointer whitespace-nowrap"
                    >
                      Request Call
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===================================================================== */}
      {/* MODAL 2: SUBMIT NEW COMMUNITY FIELD NOTE (DARK)                       */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {isNewNoteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewNoteOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-[#0D1411]/55 backdrop-blur-2xl border border-white/[0.16] shadow-[0_24px_70px_rgba(0,0,0,0.45)] p-6 space-y-4 text-white"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Submit a Field Note</h3>
                <button
                  type="button"
                  onClick={() => setIsNewNoteOpen(false)}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 flex items-center justify-center cursor-pointer text-neutral-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSubmitNewNote} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium mb-1 text-neutral-300">Topic</label>
                  <select
                    value={noteCategory}
                    onChange={(e) => setNoteCategory(e.target.value as Exclude<BlogCategory, 'All'>)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] backdrop-blur-md border border-white/15 text-xs text-white focus:outline-none focus:border-[#34D399]"
                  >
                    <option value="Field Notes" className="bg-[#0D1411] text-white">Field Notes</option>
                    <option value="Engineering" className="bg-[#0D1411] text-white">Engineering</option>
                    <option value="Playbooks" className="bg-[#0D1411] text-white">Playbooks</option>
                    <option value="AI & Agents" className="bg-[#0D1411] text-white">AI &amp; Agents</option>
                    <option value="Career & Hiring" className="bg-[#0D1411] text-white">Career &amp; Hiring</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-neutral-300">Headline</label>
                  <input
                    type="text"
                    required
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="e.g., How we cut API p99 latency by 60%"
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] backdrop-blur-md border border-white/15 text-xs text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#34D399]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1 text-neutral-300">Summary / Lesson</label>
                  <textarea
                    required
                    rows={4}
                    value={noteBody}
                    onChange={(e) => setNoteBody(e.target.value)}
                    placeholder="Share the real engineering blocker and how you solved it..."
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.05] backdrop-blur-md border border-white/15 text-xs text-white placeholder:text-neutral-400 resize-none focus:outline-none focus:border-[#34D399]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#6EE7B7] hover:bg-[#34D399] text-[#041A11] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Add to Calm Board</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
