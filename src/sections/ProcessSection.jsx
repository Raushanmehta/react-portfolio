import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Blocks,
  Check,
  FileCode2,
  FileJson,
  Files,
  GitBranch,
  RotateCcw,
  Search,
  Terminal as TerminalIcon,
} from "lucide-react";

const SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

// Token colors tuned for VS Code Dark+ aesthetic
const TOKEN_CLASS = {
  kw: "text-[#c586c0]", // import, export, const, async, await, return
  fn: "text-[#dcdcaa]", // function names
  id: "text-[#9cdcfe]", // variables, keys
  str: "text-[#ce9178]", // strings
  num: "text-[#b5cea8]", // numbers
  type: "text-[#4ec9b0]", // classes / types / JSX tags
  cmt: "text-[#6a9955] italic", // comments
  punc: "text-[#d4d4d4]", // punctuation
  yaml: "text-[#569cd6]", // yaml keys
};

const TONE_CLASS = {
  success: "text-emerald-400",
  info: "text-sky-400",
  muted: "text-neutral-400",
};

const PROCESS_STEPS = [
  {
    id: "microservices",
    step: "01",
    title: "Node.js Microservices",
    description:
      "Split domains into independent Node.js services with clean routes, health checks, and isolated databases.",
    fileName: "index.js",
    filePath: "services/orders/index.js",
    lang: "JavaScript",
    command: "npm run start:services -- gateway orders",
    running: "Booting Node.js microservices...",
    codeLines: [
      [{ t: "cmt", v: "// services/orders/index.js" }],
      [
        { t: "kw", v: "import" },
        { t: "punc", v: " express " },
        { t: "kw", v: "from" },
        { t: "str", v: ' "express"' },
        { t: "punc", v: ";" },
      ],
      [
        { t: "kw", v: "const" },
        { t: "punc", v: " " },
        { t: "id", v: "app" },
        { t: "punc", v: " = " },
        { t: "fn", v: "express" },
        { t: "punc", v: "();" },
      ],
      [
        { t: "id", v: "app" },
        { t: "punc", v: "." },
        { t: "fn", v: "get" },
        { t: "punc", v: "(" },
        { t: "str", v: '"/health"' },
        { t: "punc", v: ", (_, res) => res." },
        { t: "fn", v: "json" },
        { t: "punc", v: "({ ok: " },
        { t: "num", v: "true" },
        { t: "punc", v: " }));" },
      ],
      [
        { t: "id", v: "app" },
        { t: "punc", v: "." },
        { t: "fn", v: "listen" },
        { t: "punc", v: "(" },
        { t: "num", v: "4002" },
        { t: "punc", v: ", () => console." },
        { t: "fn", v: "log" },
        { t: "punc", v: "(" },
        { t: "str", v: '"orders-svc :4002"' },
        { t: "punc", v: "));" },
      ],
    ],
    outputs: [
      { text: "✓ api-gateway  :4000 (JWT + rate-limit)", tone: "success" },
      { text: "✓ orders-svc   :4002 (healthy, DB ready)", tone: "info" },
    ],
  },
  {
    id: "redis",
    step: "02",
    title: "Redis Caching Layer",
    description:
      "Use cache-aside in Redis for hot reads, sessions, and distributed rate limits to hit sub-15ms latency.",
    fileName: "cache.js",
    filePath: "services/gateway/cache.js",
    lang: "JavaScript",
    command: "redis-cli PING && redis-cli INFO stats",
    running: "Checking Redis hit ratio...",
    codeLines: [
      [{ t: "cmt", v: "// services/gateway/cache.js" }],
      [
        { t: "kw", v: "export async function" },
        { t: "punc", v: " " },
        { t: "fn", v: "getOrSet" },
        { t: "punc", v: "(" },
        { t: "id", v: "key" },
        { t: "punc", v: ", " },
        { t: "id", v: "fetcher" },
        { t: "punc", v: ", ttl = " },
        { t: "num", v: "60" },
        { t: "punc", v: ") {" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "const" },
        { t: "punc", v: " " },
        { t: "id", v: "hit" },
        { t: "punc", v: " = " },
        { t: "kw", v: "await" },
        { t: "punc", v: " redis." },
        { t: "fn", v: "get" },
        { t: "punc", v: "(key);" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "if" },
        { t: "punc", v: " (hit) " },
        { t: "kw", v: "return" },
        { t: "punc", v: " " },
        { t: "type", v: "JSON" },
        { t: "punc", v: "." },
        { t: "fn", v: "parse" },
        { t: "punc", v: "(hit);" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "const" },
        { t: "punc", v: " " },
        { t: "id", v: "data" },
        { t: "punc", v: " = " },
        { t: "kw", v: "await" },
        { t: "punc", v: " " },
        { t: "fn", v: "fetcher" },
        { t: "punc", v: "();" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "await" },
        { t: "punc", v: " redis." },
        { t: "fn", v: "setEx" },
        { t: "punc", v: "(key, ttl, " },
        { t: "type", v: "JSON" },
        { t: "punc", v: "." },
        { t: "fn", v: "stringify" },
        { t: "punc", v: "(data));" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "return" },
        { t: "punc", v: " data;" },
      ],
      [{ t: "punc", v: "}" }],
    ],
    outputs: [
      { text: "PONG  •  redis-primary:6379", tone: "muted" },
      { text: "✓ cache hit ratio: 97.3% (p95: 11ms)", tone: "success" },
    ],
  },
  {
    id: "nextjs",
    step: "03",
    title: "Next.js App Router",
    description:
      "Render fast SSR & ISR Server Components in Next.js, keeping client bundles small and SEO crisp.",
    fileName: "page.tsx",
    filePath: "apps/web/app/page.tsx",
    lang: "TypeScript React",
    command: "npx next build",
    running: "Compiling Next.js production build...",
    codeLines: [
      [{ t: "cmt", v: "// apps/web/app/page.tsx" }],
      [
        { t: "kw", v: "export const" },
        { t: "punc", v: " " },
        { t: "id", v: "revalidate" },
        { t: "punc", v: " = " },
        { t: "num", v: "60" },
        { t: "punc", v: "; " },
        { t: "cmt", v: "// ISR" },
      ],
      [
        { t: "kw", v: "export default async function" },
        { t: "punc", v: " " },
        { t: "fn", v: "Dashboard" },
        { t: "punc", v: "() {" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "const" },
        { t: "punc", v: " " },
        { t: "id", v: "res" },
        { t: "punc", v: " = " },
        { t: "kw", v: "await" },
        { t: "punc", v: " " },
        { t: "fn", v: "fetch" },
        { t: "punc", v: "(" },
        { t: "str", v: '`${API}/orders`' },
        { t: "punc", v: ");" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "const" },
        { t: "punc", v: " " },
        { t: "id", v: "orders" },
        { t: "punc", v: " = " },
        { t: "kw", v: "await" },
        { t: "punc", v: " res." },
        { t: "fn", v: "json" },
        { t: "punc", v: "();" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "kw", v: "return" },
        { t: "punc", v: " <" },
        { t: "type", v: "OrdersGrid" },
        { t: "punc", v: " " },
        { t: "id", v: "items" },
        { t: "punc", v: "={orders} />;" },
      ],
      [{ t: "punc", v: "}" }],
    ],
    outputs: [
      { text: "✓ Compiled successfully in 2.4s", tone: "success" },
      { text: "├ ○ /dashboard  18.2 kB  (ISR: 60s)", tone: "info" },
    ],
  },
  {
    id: "docker",
    step: "04",
    title: "Docker Compose Stack",
    description:
      "Containerize Next.js, Node.js microservices, and Redis together for identical dev and prod environments.",
    fileName: "docker-compose.yml",
    filePath: "docker-compose.yml",
    lang: "YAML",
    command: "docker compose up -d --build",
    running: "Building images & starting containers...",
    codeLines: [
      [{ t: "cmt", v: "# docker-compose.yml" }],
      [{ t: "yaml", v: "services:" }],
      [
        { t: "punc", v: "  " },
        { t: "yaml", v: "redis:" },
        { t: "punc", v: " { " },
        { t: "yaml", v: "image:" },
        { t: "str", v: " redis:7-alpine" },
        { t: "punc", v: " }" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "yaml", v: "gateway:" },
      ],
      [
        { t: "punc", v: "    " },
        { t: "yaml", v: "build:" },
        { t: "str", v: " ./services/gateway" },
      ],
      [
        { t: "punc", v: "    " },
        { t: "yaml", v: "depends_on:" },
        { t: "punc", v: " [" },
        { t: "str", v: "redis" },
        { t: "punc", v: "]" },
      ],
      [
        { t: "punc", v: "  " },
        { t: "yaml", v: "web:" },
        { t: "punc", v: " { " },
        { t: "yaml", v: "build:" },
        { t: "str", v: " ./apps/web" },
        { t: "punc", v: ", " },
        { t: "yaml", v: "ports:" },
        { t: "punc", v: " [" },
        { t: "str", v: '"3000:3000"' },
        { t: "punc", v: "] }" },
      ],
    ],
    outputs: [
      { text: "✔ app-redis    Healthy   0.8s", tone: "success" },
      { text: "✔ app-gateway  Started   1.4s", tone: "success" },
      { text: "✔ app-web      Started   1.9s", tone: "success" },
    ],
  },
  {
    id: "deploy",
    step: "05",
    title: "CI/CD & Scale Live",
    description:
      "Automate lint, tests, Docker image builds, and horizontal scaling with zero-downtime production rollouts.",
    fileName: "deploy.yml",
    filePath: ".github/workflows/deploy.yml",
    lang: "YAML",
    command: "docker compose up -d --scale orders-svc=3",
    running: "Scaling replicas & verifying health...",
    codeLines: [
      [{ t: "cmt", v: "# .github/workflows/deploy.yml" }],
      [
        { t: "yaml", v: "name:" },
        { t: "str", v: " Deploy Platform" },
      ],
      [
        { t: "yaml", v: "on:" },
        { t: "punc", v: " { " },
        { t: "yaml", v: "push:" },
        { t: "punc", v: " { " },
        { t: "yaml", v: "branches:" },
        { t: "punc", v: " [" },
        { t: "str", v: "main" },
        { t: "punc", v: "] } }" },
      ],
      [{ t: "yaml", v: "jobs:" }],
      [
        { t: "punc", v: "  " },
        { t: "yaml", v: "ship:" },
      ],
      [
        { t: "punc", v: "    " },
        { t: "yaml", v: "steps:" },
      ],
      [
        { t: "punc", v: "      - " },
        { t: "yaml", v: "run:" },
        { t: "str", v: " npm test && docker compose up -d" },
      ],
    ],
    outputs: [
      { text: "orders-svc  Up (healthy)  3/3 replicas", tone: "info" },
      { text: "✓ production live • 0 errors, 99.98% uptime", tone: "success" },
    ],
  },
];

// Renders a prefix of `charCount` characters across tokenized lines safely in React
const renderTypedLines = (lines, charCount) => {
  let remaining = charCount;
  const rendered = [];

  for (let i = 0; i < lines.length; i += 1) {
    if (remaining <= 0 && i > 0) break;
    const tokens = lines[i];
    const lineTokens = [];

    for (let j = 0; j < tokens.length; j += 1) {
      if (remaining <= 0) break;
      const tok = tokens[j];
      const slice = tok.v.slice(0, remaining);
      remaining -= slice.length;
      lineTokens.push(
        <span key={j} className={TOKEN_CLASS[tok.t] || "text-[#d4d4d4]"}>
          {slice}
        </span>
      );
    }

    rendered.push({ index: i, tokens: lineTokens });
    if (remaining <= 0) break;
    remaining -= 1; // newline separator cost
  }

  return rendered;
};

const ProcessSection = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [codeChars, setCodeChars] = useState(0);
  const [cmdChars, setCmdChars] = useState(0);
  // phase: "coding" -> "typing" -> "running" -> "done"
  const [phase, setPhase] = useState("coding");
  const [spinnerIdx, setSpinnerIdx] = useState(0);
  const [runSeed, setRunSeed] = useState(0);
  const editorRef = useRef(null);
  const terminalRef = useRef(null);

  const currentStep = PROCESS_STEPS[stepIndex];

  const totalCodeChars = useMemo(
    () =>
      currentStep.codeLines.reduce(
        (sum, line) => sum + line.reduce((s, tok) => s + tok.v.length, 0) + 1,
        0
      ),
    [currentStep]
  );

  const visibleLines = useMemo(
    () => renderTypedLines(currentStep.codeLines, codeChars),
    [currentStep.codeLines, codeChars]
  );

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.scrollTop = editorRef.current.scrollHeight;
    }
  }, [codeChars]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [phase, cmdChars]);

  useEffect(() => {
    if (phase !== "running") return undefined;
    const id = setInterval(() => {
      setSpinnerIdx((prev) => (prev + 1) % SPINNER_FRAMES.length);
    }, 85);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (!isOpen) return undefined;
    let timer;

    const startDelay = codeChars === 0 && cmdChars === 0 && phase === "coding" && stepIndex === 0 && runSeed === 0 ? 450 : 0;

    if (phase === "coding") {
      if (codeChars < totalCodeChars) {
        timer = setTimeout(() => {
          setCodeChars((prev) => Math.min(prev + 3, totalCodeChars));
        }, startDelay || 22);
      } else {
        timer = setTimeout(() => setPhase("typing"), 260);
      }
    } else if (phase === "typing") {
      if (cmdChars < currentStep.command.length) {
        timer = setTimeout(() => setCmdChars((prev) => prev + 1), 28);
      } else {
        timer = setTimeout(() => setPhase("running"), 200);
      }
    } else if (phase === "running") {
      timer = setTimeout(() => setPhase("done"), 1100);
    } else if (phase === "done") {
      timer = setTimeout(() => {
        const nextIdx = (stepIndex + 1) % PROCESS_STEPS.length;
        setStepIndex(nextIdx);
        setCodeChars(0);
        setCmdChars(0);
        setPhase("coding");
      }, 1500);
    }

    return () => clearTimeout(timer);
  }, [isOpen, phase, codeChars, cmdChars, totalCodeChars, stepIndex, currentStep, runSeed]);

  const handleSelectStep = (idx) => {
    setIsOpen(true);
    setStepIndex(idx);
    setCodeChars(0);
    setCmdChars(0);
    setPhase("coding");
    setRunSeed((prev) => prev + 1);
  };

  const handleReplay = () => handleSelectStep(0);

  const phaseLabel =
    phase === "coding"
      ? "coding..."
      : phase === "typing"
        ? "terminal..."
        : phase === "running"
          ? "running..."
          : "done";

  return (
    <section
      id="process"
      className="w-full px-[6%] md:px-[12%] py-16 sm:py-24 scroll-mt-20"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 xl:gap-20 items-center">
        {/* LEFT: End-to-End Architecture Steps */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-5 text-left"
        >
          <p className="text-xs font-mono font-medium uppercase tracking-wide text-pink-500 mb-2">
            End-to-End Workflow
          </p>
          <h2 className="text-3xl sm:text-4xl font-Ove text-gray-900 dark:text-white leading-tight">
            How I architect large-scale apps.
          </h2>
          <p className="mt-3 text-sm sm:text-base font-Ove text-gray-600 dark:text-gray-400 leading-relaxed">
            Node.js microservices, Redis caching, Next.js, and Docker — watch
            each file get written in VS Code and deployed live.
          </p>

          <div className="mt-7 divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10">
            {PROCESS_STEPS.map((item, idx) => {
              const isActive = idx === stepIndex;
              const isDone = idx < stepIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  className={`w-full text-left py-3.5 px-3 flex items-start gap-3.5 transition-colors border-l-2 ${
                    isActive
                      ? "border-pink-500 bg-pink-500/[0.04] dark:bg-white/[0.04]"
                      : "border-transparent hover:bg-gray-50 dark:hover:bg-white/[0.02]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-mono font-medium transition-colors ${
                      isActive
                        ? "bg-pink-500 text-white"
                        : isDone
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-gray-100 text-gray-500 dark:bg-white/10 dark:text-gray-400"
                    }`}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" /> : item.step}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-semibold font-Ove transition-colors ${
                          isActive
                            ? "text-gray-900 dark:text-white"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {item.title}
                      </span>
                      {isActive && (
                        <span className="text-xs font-mono text-pink-500 shrink-0">
                          {phaseLabel}
                        </span>
                      )}
                    </div>

                    {isActive && (
                      <motion.p
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className="mt-1 text-xs sm:text-[13px] text-gray-600 dark:text-gray-400 leading-relaxed"
                      >
                        {item.description}
                      </motion.p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* RIGHT: MacBook Pro Running VS Code (Smooth 3D Lid Open) */}
        <motion.div
          initial={{ opacity: 0.92 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          onViewportEnter={() => setIsOpen(true)}
          style={{ perspective: "1600px" }}
          className="lg:col-span-7 w-full lg:pl-4"
        >
          {/* Display Lid — Hinged at bottom center */}
          <motion.div
            initial={{ rotateX: -62 }}
            animate={isOpen ? { rotateX: 0 } : { rotateX: -62 }}
            transition={{ duration: 1.55, ease: [0.16, 1, 0.3, 1] }}
            style={{
              transformOrigin: "bottom center",
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
              willChange: "transform",
            }}
            className="relative mx-auto w-[94%] rounded-t-[16px] sm:rounded-t-[24px] p-[2px] bg-gradient-to-b from-[#b7b9bd] via-[#7f8185] to-[#4e5054]"
          >
            <div className="relative rounded-t-[14px] sm:rounded-t-[22px] bg-[#060606] p-[5px] sm:p-[8px] pb-[10px] sm:pb-[14px]">
              {/* VS Code Fullscreen Window */}
              <motion.div
                initial={{ opacity: 0.08 }}
                animate={{ opacity: isOpen ? 1 : 0.08 }}
                transition={{
                  delay: 0.32,
                  duration: 1.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative aspect-[16/10] w-full rounded-[8px] sm:rounded-[12px] overflow-hidden bg-[#1e1e1e] flex flex-col text-neutral-200 select-none"
              >
                {/* MacBook Pro Notch */}
                <div
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-[15%] h-[12px] sm:h-[18px] bg-[#060606] rounded-b-[8px] sm:rounded-b-[10px] z-20 flex items-center justify-center"
                >
                  <span className="h-[3px] w-[3px] sm:h-[4px] sm:w-[4px] rounded-full bg-[#1a2234] ring-1 ring-white/10" />
                </div>

                {/* VS Code Titlebar */}
                <div className="h-7 sm:h-9 px-3 sm:px-4 pt-1.5 sm:pt-2 flex items-center justify-between bg-[#181818] border-b border-white/[0.06] shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <span className="text-[9px] sm:text-[11px] font-sans text-neutral-400 truncate max-w-[55%]">
                    {currentStep.fileName} — platform-stack
                  </span>
                  <button
                    type="button"
                    onClick={handleReplay}
                    title="Replay workflow"
                    aria-label="Replay VS Code workflow"
                    className="text-neutral-500 hover:text-white transition-colors p-0.5 rounded"
                  >
                    <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </button>
                </div>

                {/* VS Code Main Body */}
                <div className="flex-1 flex min-h-0">
                  {/* Activity Bar */}
                  <div className="hidden sm:flex w-8 bg-[#181818] border-r border-white/[0.06] flex-col items-center py-2.5 gap-3 text-neutral-500 shrink-0">
                    <Files className="h-3.5 w-3.5 text-white" />
                    <Search className="h-3.5 w-3.5" />
                    <GitBranch className="h-3.5 w-3.5" />
                    <Blocks className="h-3.5 w-3.5" />
                  </div>

                  {/* Explorer Sidebar */}
                  <div className="hidden md:flex w-36 bg-[#181818] border-r border-white/[0.06] flex-col py-2 text-left shrink-0 overflow-hidden">
                    <span className="px-2.5 pb-1.5 text-[9px] font-sans font-semibold uppercase tracking-wide text-neutral-500">
                      Explorer
                    </span>
                    {PROCESS_STEPS.map((file, idx) => {
                      const active = idx === stepIndex;
                      return (
                        <button
                          key={file.id}
                          type="button"
                          onClick={() => handleSelectStep(idx)}
                          className={`px-2.5 py-1 flex items-center gap-1.5 text-[10px] font-mono truncate transition-colors ${
                            active
                              ? "bg-[#37373d] text-white"
                              : "text-neutral-400 hover:bg-white/[0.04]"
                          }`}
                        >
                          {file.fileName.endsWith(".yml") ? (
                            <FileJson className="h-3 w-3 text-amber-400 shrink-0" />
                          ) : (
                            <FileCode2 className="h-3 w-3 text-sky-400 shrink-0" />
                          )}
                          <span className="truncate">{file.fileName}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Editor + Integrated Terminal */}
                  <div className="flex-1 flex flex-col min-w-0 min-h-0">
                    {/* Open Editor Tab */}
                    <div className="h-6 sm:h-7 bg-[#181818] border-b border-white/[0.06] flex items-center shrink-0">
                      <div className="h-full px-2.5 sm:px-3 bg-[#1e1e1e] border-t-2 border-t-[#007acc] border-r border-r-white/[0.06] flex items-center gap-1.5 text-[9px] sm:text-[10.5px] font-mono text-white">
                        {currentStep.fileName.endsWith(".yml") ? (
                          <FileJson className="h-3 w-3 text-amber-400 shrink-0" />
                        ) : (
                          <FileCode2 className="h-3 w-3 text-sky-400 shrink-0" />
                        )}
                        <span className="truncate">{currentStep.fileName}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-neutral-400 ml-0.5" />
                      </div>
                    </div>

                    {/* Code Editor Area */}
                    <div
                      ref={editorRef}
                      className="flex-[1.45] bg-[#1e1e1e] px-2 py-2 sm:px-3 sm:py-2.5 font-mono text-[8.5px] sm:text-[11px] leading-[1.6] text-left overflow-y-auto no-scrollbar"
                    >
                      {visibleLines.map((line, i) => {
                        const isLast = i === visibleLines.length - 1;
                        return (
                          <div key={line.index} className="flex gap-2.5 sm:gap-3">
                            <span className="w-4 text-right text-neutral-600 shrink-0 tabular-nums">
                              {line.index + 1}
                            </span>
                            <div className="whitespace-pre overflow-hidden text-ellipsis">
                              {line.tokens}
                              {isLast && phase === "coding" && (
                                <span className="inline-block w-[1.5px] h-[11px] sm:h-[13px] bg-[#aeafad] animate-pulse align-middle ml-[1px]" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Integrated Terminal Panel */}
                    <div className="flex-1 bg-[#141414] border-t border-white/[0.08] flex flex-col min-h-0">
                      <div className="h-5 sm:h-6 px-2.5 sm:px-3 flex items-center gap-3 border-b border-white/[0.06] text-[8px] sm:text-[9.5px] font-sans uppercase tracking-wide shrink-0">
                        <span className="text-neutral-500 hidden sm:inline">
                          Problems
                        </span>
                        <span className="text-neutral-500 hidden sm:inline">
                          Output
                        </span>
                        <span className="h-full flex items-center gap-1 text-white border-b border-[#007acc]">
                          <TerminalIcon className="h-2.5 w-2.5" />
                          Terminal
                        </span>
                      </div>

                      <div
                        ref={terminalRef}
                        className="flex-1 px-2.5 py-1.5 sm:px-3 sm:py-2 font-mono text-[8.5px] sm:text-[10.5px] leading-[1.55] text-left overflow-y-auto no-scrollbar"
                      >
                        <div className="flex items-center gap-1.5 whitespace-nowrap overflow-hidden">
                          <span className="text-emerald-400">raushan@dev</span>
                          <span className="text-indigo-400">&gt;</span>
                          <span className="text-neutral-100 truncate">
                            {phase === "coding"
                              ? ""
                              : currentStep.command.slice(0, cmdChars)}
                          </span>
                          {phase === "typing" && (
                            <span className="inline-block w-[5px] h-[10px] sm:h-[12px] bg-indigo-400 animate-pulse align-middle" />
                          )}
                        </div>

                        {phase === "running" && (
                          <div className="flex items-center gap-1.5 text-neutral-300 mt-0.5">
                            <span className="text-indigo-400">
                              {SPINNER_FRAMES[spinnerIdx]}
                            </span>
                            <span>{currentStep.running}</span>
                          </div>
                        )}

                        {phase === "done" &&
                          currentStep.outputs.map((line) => (
                            <div
                              key={line.text}
                              className={`truncate mt-0.5 ${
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

                {/* VS Code Status Bar */}
                <div className="h-4 sm:h-5 px-2 sm:px-3 bg-[#007acc] text-white flex items-center justify-between text-[8px] sm:text-[9.5px] font-sans shrink-0">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="flex items-center gap-1">
                      <GitBranch className="h-2.5 w-2.5" />
                      main*
                    </span>
                    <span className="hidden sm:inline">0 errors, 0 warnings</span>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="hidden sm:inline">UTF-8</span>
                    <span>{currentStep.lang}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* MacBook Aluminum Base / Chin */}
          <div className="relative mx-auto w-full">
            <div className="mx-auto w-[94%] h-[3px] sm:h-[4px] bg-[#1a1a1c]" />
            <div className="relative w-full h-[14px] sm:h-[20px] rounded-t-[2px] rounded-b-[10px] sm:rounded-b-[14px] bg-gradient-to-b from-[#babcc0] via-[#9ea0a5] to-[#74767b]">
              <div className="mx-auto w-[15%] h-[5px] sm:h-[7px] rounded-b-[6px] bg-gradient-to-b from-[#6e7075] to-[#87898e]" />
            </div>
            <div className="flex justify-between px-[6%] -mt-[1px]">
              <div className="w-[7%] h-[3px] sm:h-[4px] rounded-b-sm bg-[#2b2c30]" />
              <div className="w-[7%] h-[3px] sm:h-[4px] rounded-b-sm bg-[#2b2c30]" />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProcessSection;
