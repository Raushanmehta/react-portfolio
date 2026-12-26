import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { recordSiteVisitAPI } from "@/api/visit.api";

const STORAGE_KEY = "rm_welcome_signature_accepted";
const OPEN_DELAY_MS = 10_000;

const WelcomeSignatureModal = () => {
  const [open, setOpen] = useState(false);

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

  const handleAccept = () => {
    let firstAccept = true;
    try {
      firstAccept = !window.sessionStorage.getItem(STORAGE_KEY);
      window.sessionStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    setOpen(false);

    if (firstAccept) {
      recordSiteVisitAPI().catch(() => {});
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter") {
        handleAccept();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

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
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[600px] rounded-[20px] bg-[#161617] border border-white/[0.08] overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Upper Handwritten Signature Stage */}
            <div className="relative bg-[#181819] px-6 sm:px-10 pt-8 pb-6 sm:pt-11 sm:pb-7 flex flex-col items-center justify-center overflow-hidden">
              {/* Favicon Logo */}
              <img
                src="/favicon-icon.svg"
                alt="Raushan Mehta"
                className="h-10 w-10 sm:h-11 sm:w-11 object-contain rounded-full mb-4 ring-1 ring-white/15 bg-white/5 p-0.5"
              />

              <motion.p
                initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 1.4, ease: [0.25, 1, 0.5, 1], delay: 0.15 }}
                className="text-[36px] sm:text-[58px] leading-none text-[#e4e9f0] select-none whitespace-nowrap tracking-wide"
                style={{ fontFamily: "'Great Vibes', cursive" }}
              >
                Thank you for visiting!
              </motion.p>

              {/* Sweeping Handwritten Flourish Underline */}
              <svg
                viewBox="0 0 420 44"
                fill="none"
                aria-hidden="true"
                className="w-[82%] max-w-[380px] -mt-2 sm:-mt-3 overflow-visible"
              >
                <motion.path
                  d="M12 24 C 95 40, 225 32, 398 10 C 310 22, 155 44, 52 34 C 32 32, 38 22, 82 22 C 165 22, 275 18, 368 12"
                  stroke="#e4e9f0"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: 1.25,
                    ease: [0.22, 1, 0.36, 1],
                    delay: 0.55,
                  }}
                />
              </svg>
            </div>

            {/* Bottom Divider & Footer Bar */}
            <div className="bg-[#111112] border-t border-white/[0.08] px-5 sm:px-7 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/favicon-icon.svg"
                  alt=""
                  className="h-5 w-5 object-contain shrink-0 opacity-90"
                />
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                  <span className="text-sm sm:text-[15px] font-semibold text-white whitespace-nowrap">
                    Raushan Mehta
                  </span>
                  <span className="text-xs sm:text-[13px] text-neutral-500 truncate">
                    Full Stack Engineer
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAccept}
                className="shrink-0 px-5 py-2 rounded-full bg-white text-[#09090b] text-xs sm:text-[13px] font-semibold hover:bg-neutral-200 active:scale-95 transition cursor-pointer"
              >
                Accept
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeSignatureModal;
