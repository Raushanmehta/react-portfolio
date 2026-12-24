// Shared Tailwind class tokens for consistent admin UI
export const ADMIN_INPUT_CLS =
  "w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40";

export const ADMIN_TEXTAREA_CLS =
  "w-full p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/60 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40";

export const ADMIN_PRIMARY_BTN_CLS =
  "inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-lg shadow-blue-600/20 transition w-max";

export const ADMIN_CARD_CLS =
  "rounded-2xl bg-white dark:bg-[#1E293B] ring-1 ring-slate-200/70 dark:ring-white/5 shadow-sm";

/**
 * Normalizes project.deployed across boolean and legacy string formats.
 */
export const isProjectDeployed = (value) =>
  value === true || value === "true" || value === "Yes";

/**
 * Extracts a safe user-facing error message from an Axios error object.
 */
export const getErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || fallback;

/**
 * Cleans legacy stringified "undefined" URL values from database records.
 */
export const sanitizeOptionalUrl = (value) =>
  value && value !== "undefined" ? value : "";

/**
 * Maps numeric skill proficiency to a display label and Tailwind badge classes.
 */
export const getSkillLevel = (proficiency) => {
  const value = Number(proficiency) || 0;
  if (value >= 85) {
    return {
      label: "Elite",
      className: "bg-emerald-500/10 text-emerald-500",
    };
  }
  if (value >= 60) {
    return {
      label: "Advanced",
      className: "bg-blue-500/10 text-blue-500",
    };
  }
  return {
    label: "Practitioner",
    className: "bg-slate-500/10 text-slate-500",
  };
};

/**
 * Returns a reversed shallow copy of a list without mutating cached arrays.
 */
export const reverseCopy = (items) =>
  Array.isArray(items) ? [...items].reverse() : [];
