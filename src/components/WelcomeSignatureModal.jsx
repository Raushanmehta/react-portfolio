import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, X } from "lucide-react";
import { recordSiteVisitAPI } from "@/api/visit.api";

const STORAGE_KEY = "rm_welcome_signature_accepted";
const OPEN_DELAY_MS = 10_000;
const CLOSE_AFTER_LIKE_MS = 1250;

const CONFETTI_COLORS = [
  "#b820e6",
  "#da7d20",
  "#ec4899",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
];

// Deterministic burst particles (no extra dependency needed)
const createConfettiParticles = (count = 36) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.14;
    const distance = 90 + (i % 5) * 42;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance - 55;
    const rotate = ((i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 90));
    const isCircle = i % 3 === 0;
    const size = isCircle ? 7 + (i % 3) * 2 : 6 + (i % 3) * 2;
    return {
      id: i,
      x,
      y,
      rotate,
      size,
      isCircle,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      delay: (i % 6) * 0.025,
    };
  });

const WelcomeSignatureModal = () => {
  const [open, setOpen] = useState(false);
  const [liked, setLiked] = useState(false);
  const closeTimerRef = useRef(null);

  const confettiParticles = useMemo(() => createConfettiParticles(36), []);

  useEffect(() => {
    let alreadyAccepted = false;
    try {
      alreadyAccepted = Boolean(window.sessionStorage.getItem(STORAGE_KEY));
    } catch {
      alreadyAccepted = false;
    }

    if (alreadyAccepted) return undefined;

    const timer = setTimeout(() => {
      setOpen(true);
    }, OPEN_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const markVisited = useCallback(() => {
    let firstAccept = true;
    try {
      firstAccept = !window.sessionStorage.getItem(STORAGE_KEY);
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    if (firstAccept) {
      recordSiteVisitAPI().catch(() => {});
    }
  }, []);

  const handleClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    markVisited();
    setOpen(false);
  }, [markVisited]);

  const handleLike = useCallback(() => {
    if (liked) return;
    setLiked(true);
    markVisited();

    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, CLOSE_AFTER_LIKE_MS);
  }, [liked, markVisited]);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "Enter") {
        handleLike();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, handleClose, handleLike]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome signature card"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/45 dark:bg-black/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[600px] rounded-2xl bg-white dark:bg-[#0F172A] border border-gray-200 dark:border-white/10 shadow-xl overflow-visible"
          >
            {/* Confetti Burst Layer (Originates from card center/right on Like) */}
            {liked && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-visible z-30 flex items-center justify-center"
              >
                {confettiParticles.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 30, opacity: 1, scale: 0.4, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: [30, p.y, p.y + 110],
                      opacity: [1, 1, 0],
                      scale: [0.4, 1.15, 0.7],
                      rotate: p.rotate,
                    }}
                    transition={{
                      duration: 1.05,
                      delay: p.delay,
                      ease: [0.2, 0.85, 0.35, 1],
                    }}
                    style={{
                      width: p.size,
                      height: p.isCircle ? p.size : p.size * 0.55,
                      backgroundColor: p.color,
                      borderRadius: p.isCircle ? "9999px" : "2px",
                    }}
                    className="absolute"
                  />
                ))}
              </div>
            )}

            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close welcome card"
              className="absolute top-3.5 right-3.5 z-20 h-8 w-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-800 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 transition"
            >
              <X size={16} />
            </button>

            {/* Upper Handwritten Signature Stage */}
            <div className="relative rounded-t-2xl bg-gradient-to-b from-gray-50 to-white dark:from-[#131c31] dark:to-[#0F172A] px-6 sm:px-10 pt-9 pb-6 sm:pt-11 sm:pb-7 flex flex-col items-center justify-center overflow-hidden">
              {/* Favicon Logo */}
              <img
                src="/favicon-icon.svg"
                alt="Raushan Mehta"
                className="h-11 w-11 sm:h-12 sm:w-12 object-contain rounded-full mb-4 ring-1 ring-gray-200 dark:ring-white/15 bg-white dark:bg-white/5 p-0.5"
              />

              <motion.p
                initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                transition={{
                  duration: 1.35,
                  ease: [0.25, 1, 0.5, 1],
                  delay: 0.15,
                }}
                className="text-[36px] sm:text-[56px] leading-tight text-gray-900 dark:text-white select-none whitespace-nowrap tracking-wide"
                style={{ fontFamily: "'Great Vibes', cursive" }}
              >
                Thank you for visiting!
              </motion.p>

              {/* Sweeping Handwritten Flourish Underline (Portfolio Gradient) */}
              <svg
                viewBox="0 0 420 44"
                fill="none"
                aria-hidden="true"
                className="w-[82%] max-w-[380px] -mt-2 sm:-mt-3 overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="welcome-flourish-gradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="0%"
                  >
                    <stop offset="0%" stopColor="#b820e6" />
                    <stop offset="100%" stopColor="#da7d20" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M12 24 C 95 40, 225 32, 398 10 C 310 22, 155 44, 52 34 C 32 32, 38 22, 82 22 C 165 22, 275 18, 368 12"
                  stroke="url(#welcome-flourish-gradient)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: 1.2,
                    ease: [0.22, 1, 0.36, 1],
                    delay: 0.5,
                  }}
                />
              </svg>
            </div>

            {/* Bottom Divider & Footer Bar */}
            <div className="rounded-b-2xl bg-gray-50/90 dark:bg-[#0B1120] border-t border-gray-200/80 dark:border-white/10 px-5 sm:px-7 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/favicon-icon.svg"
                  alt=""
                  className="h-5 w-5 object-contain shrink-0 rounded-full"
                />
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                  <span className="text-sm sm:text-[15px] font-semibold text-gray-900 dark:text-white whitespace-nowrap">
                    Raushan Mehta
                  </span>
                  <span className="text-xs sm:text-[13px] text-gray-500 dark:text-slate-400 truncate">
                    Full Stack Engineer
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={handleLike}
                whileTap={{ scale: 0.94 }}
                className={`shrink-0 inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                  liked
                    ? "bg-pink-500 text-white"
                    : "bg-gradient-to-r from-[#b820e6] to-[#da7d20] text-white hover:opacity-90"
                }`}
              >
                <motion.span
                  animate={liked ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                  transition={{ duration: 0.38, ease: "easeOut" }}
                  className="inline-flex"
                >
                  <Heart
                    size={15}
                    className={liked ? "fill-white text-white" : "text-white"}
                  />
                </motion.span>
                {liked ? "Liked!" : "Like"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeSignatureModal;
