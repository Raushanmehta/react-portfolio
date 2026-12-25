import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

const PROCESS_STEPS = [
  {
    id: "branch",
    command: "git checkout -b feat/api-caching",
    running: "Preparing feature branch...",
    outputs: [
      { text: "Switched to a new branch 'feat/api-caching'", tone: "muted" },
    ],
  },
  {
    id: "test",
    command: "npm test -- --coverage",
    running: "Running unit & integration suites...",
    outputs: [
      { text: "PASS  src/services/cache.test.js (184 ms)", tone: "success" },
      { text: "PASS  src/routes/projects.api.test.js (312 ms)", tone: "success" },
      { text: "Tests: 42 passed, 42 total • Coverage: 92.4%", tone: "info" },
    ],
  },
  {
    id: "build",
    command: "npm run build",
    running: "Optimizing chunks & tree-shaking...",
    outputs: [
      { text: "✓ 2220 modules transformed", tone: "success" },
      { text: "dist/assets/index.js   32.8 kB gzip", tone: "muted" },
      { text: "✓ built in 1.18s (p95 API latency: 48ms)", tone: "success" },
    ],
  },
  {
    id: "commit",
    command: 'git commit -m "perf: add SWR cache & fix N+1 query"',
    running: "Running lint-staged & security checks...",
    outputs: [
      { text: "✓ eslint: 0 errors, 0 warnings", tone: "success" },
      { text: "[feat/api-caching a4f29c1] 4 files changed, +164 -78", tone: "muted" },
    ],
  },
  {
    id: "deploy",
    command: "git push origin feat/api-caching",
    running: "Pushing to remote & triggering CI...",
    outputs: [
      { text: "remote: ✓ CI pipeline green • Preview deployed", tone: "success" },
      { text: "To github.com:raushanmehta/portfolio.git", tone: "info" },
    ],
  },
];

const TONE_CLASS = {
  success: "text-emerald-400",
  info: "text-sky-400",
  muted: "text-neutral-400",
};

const ProcessSection = () => {
  const [stepIndex, setStepIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(0);
  // phase: "typing" -> "running" -> "done"
  const [phase, setPhase] = useState("typing");
  const [spinnerIdx, setSpinnerIdx] = useState(0);
  const [history, setHistory] = useState([]);
  const [runSeed, setRunSeed] = useState(0);
  const terminalRef = useRef(null);

  const currentStep = PROCESS_STEPS[stepIndex];

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history, phase, typedLength]);

  useEffect(() => {
    if (phase !== "running") return undefined;
    const id = setInterval(() => {
      setSpinnerIdx((prev) => (prev + 1) % SPINNER_FRAMES.length);
    }, 85);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    let timer;

    if (phase === "typing") {
      if (typedLength < currentStep.command.length) {
        timer = setTimeout(() => {
          setTypedLength((prev) => prev + 1);
        }, 34);
      } else {
        timer = setTimeout(() => {
          setPhase("running");
        }, 220);
      }
    } else if (phase === "running") {
      timer = setTimeout(() => {
        setPhase("done");
      }, 1150);
    } else if (phase === "done") {
      timer = setTimeout(() => {
        if (stepIndex < PROCESS_STEPS.length - 1) {
          setHistory((prev) => [...prev.slice(-3), currentStep]);
          setStepIndex((prev) => prev + 1);
          setTypedLength(0);
          setPhase("typing");
        } else {
          setHistory([]);
          setStepIndex(0);
          setTypedLength(0);
          setPhase("typing");
        }
      }, 1250);
    }

    return () => clearTimeout(timer);
  }, [phase, typedLength, stepIndex, currentStep, runSeed]);

  const handleReplay = () => {
    setHistory([]);
    setStepIndex(0);
    setTypedLength(0);
    setPhase("typing");
    setRunSeed((prev) => prev + 1);
  };

  return (
    <section
      id="process"
      className="w-full px-[6%] md:px-[12%] py-16 sm:py-24 scroll-mt-20"
    >
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center mb-12 sm:mb-16"
      >
        <h2 className="text-center text-3xl font-Ove mb-2">
          Process
        </h2>
        <p className="text-base font-Ove text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
          From feature branch to production — testing, optimizing, and shipping
          reliable full-stack software every day.
        </p>
      </motion.div>

      {/* MacBook Pro Mockup (Fullscreen Terminal) */}
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="max-w-4xl mx-auto px-3 sm:px-6"
      >
        {/* Display Lid */}
        <div className="relative mx-auto w-[90%] rounded-t-[16px] sm:rounded-t-[24px] p-[2px] bg-gradient-to-b from-[#b7b9bd] via-[#7f8185] to-[#4e5054]">
          <div className="relative rounded-t-[14px] sm:rounded-t-[22px] bg-[#060606] p-[5px] sm:p-[8px] pb-[10px] sm:pb-[14px]">
            {/* Fullscreen Terminal Screen Area */}
            <div className="relative aspect-[16/10] w-full rounded-[8px] sm:rounded-[12px] overflow-hidden bg-[#1e1e20] flex flex-col">
              {/* MacBook Pro Notch */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[15%] h-[13px] sm:h-[20px] bg-[#060606] rounded-b-[8px] sm:rounded-b-[11px] z-20 flex items-center justify-center"
              >
                <span className="h-[3px] w-[3px] sm:h-[5px] sm:w-[5px] rounded-full bg-[#1a2234] ring-1 ring-white/10" />
              </div>

              {/* macOS Fullscreen Terminal Titlebar */}
              <div className="group relative z-10 h-8 sm:h-11 px-3 sm:px-5 pt-2 sm:pt-3 flex items-center justify-between bg-[#1e1e20] border-b border-white/[0.06] shrink-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#4a4a4e] group-hover:bg-[#ff5f57] transition-colors duration-200" />
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#4a4a4e] group-hover:bg-[#febc2e] transition-colors duration-200" />
                  <span className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#4a4a4e] group-hover:bg-[#28c840] transition-colors duration-200" />
                  <span className="ml-2 text-[10px] sm:text-[12px] font-medium text-neutral-400 tracking-wide select-none">
                    portfolio-api — zsh
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleReplay}
                  title="Replay terminal"
                  aria-label="Replay terminal animation"
                  className="text-neutral-500 hover:text-white transition-colors p-1 rounded"
                >
                  <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </button>
              </div>

              {/* Fullscreen Terminal Body */}
              <div
                ref={terminalRef}
                className="flex-1 bg-[#09090b] px-4 py-3.5 sm:px-7 sm:py-5 font-mono text-[9.5px] sm:text-[13px] leading-[1.65] text-left overflow-y-auto no-scrollbar flex flex-col justify-start gap-2.5"
              >
                {/* Previous Completed Commands */}
                {history.map((item) => (
                  <div key={item.id} className="space-y-0.5 opacity-70">
                    <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-hidden">
                      <span className="text-emerald-400/80 hidden sm:inline">
                        raushan@dev
                      </span>
                      <span className="text-neutral-500">~/portfolio</span>
                      <span className="text-indigo-400 font-bold">&gt;</span>
                      <span className="text-neutral-200 truncate">
                        {item.command}
                      </span>
                    </div>
                    {item.outputs.map((line) => (
                      <div
                        key={line.text}
                        className={`pl-2 sm:pl-4 truncate ${
                          TONE_CLASS[line.tone] || "text-neutral-400"
                        }`}
                      >
                        {line.text}
                      </div>
                    ))}
                  </div>
                ))}

                {/* Active Command */}
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap overflow-hidden">
                    <span className="text-emerald-400 hidden sm:inline">
                      raushan@dev
                    </span>
                    <span className="text-neutral-500">~/portfolio</span>
                    <span className="text-indigo-400 font-bold">&gt;</span>
                    <span className="text-neutral-100">
                      {currentStep.command.slice(0, typedLength)}
                    </span>
                    {phase === "typing" && (
                      <span className="inline-block w-[6px] sm:w-[7px] h-[12px] sm:h-[15px] bg-indigo-400 animate-pulse align-middle" />
                    )}
                  </div>

                  {phase === "running" && (
                    <div className="flex items-center gap-2 pl-2 sm:pl-4 text-neutral-300">
                      <span className="text-indigo-400 w-3 inline-block">
                        {SPINNER_FRAMES[spinnerIdx]}
                      </span>
                      <span className="animate-pulse">
                        {currentStep.running}
                      </span>
                    </div>
                  )}

                  {phase === "done" &&
                    currentStep.outputs.map((line) => (
                      <div
                        key={line.text}
                        className={`pl-2 sm:pl-4 truncate ${
                          TONE_CLASS[line.tone] || "text-neutral-400"
                        }`}
                      >
                        {line.text}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MacBook Aluminum Base / Chin */}
        <div className="relative mx-auto w-full">
          <div className="mx-auto w-[90%] h-[3px] sm:h-[4px] bg-[#1a1a1c]" />
          <div className="relative w-full h-[14px] sm:h-[22px] rounded-t-[2px] rounded-b-[10px] sm:rounded-b-[14px] bg-gradient-to-b from-[#babcc0] via-[#9ea0a5] to-[#74767b]">
            <div className="mx-auto w-[15%] h-[5px] sm:h-[7px] rounded-b-[6px] bg-gradient-to-b from-[#6e7075] to-[#87898e]" />
          </div>
          <div className="flex justify-between px-[6%] -mt-[1px]">
            <div className="w-[7%] h-[3px] sm:h-[4px] rounded-b-sm bg-[#2b2c30]" />
            <div className="w-[7%] h-[3px] sm:h-[4px] rounded-b-sm bg-[#2b2c30]" />
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default ProcessSection;
