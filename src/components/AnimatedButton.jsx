import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { safeUrl } from "@/lib/sanitize";

const BUTTON_FILL = {
  variants: {
    rest: { scaleY: 0 },
    hover: { scaleY: 1 },
  },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
};

const BUTTON_SHINE = {
  variants: {
    rest: { x: "-150%", opacity: 0 },
    hover: { x: "260%", opacity: [0, 0.38, 0] },
  },
  transition: { duration: 0.65, ease: "easeInOut" },
};

const BUTTON_ARROW = {
  variants: {
    rest: { x: 0, y: 0, rotate: 0 },
    hover: { x: 3, y: -1, rotate: 6 },
  },
  transition: { type: "spring", stiffness: 380, damping: 18 },
};

const VARIANT_CLASSES = {
  gradient: {
    base: "bg-gradient-to-r from-[#b820e6] to-[#da7d20] text-white dark:border dark:border-white/15 shadow-md",
    fill: "bg-[#1a1a1a]",
    label: "",
    iconWrap: "bg-white/15 text-white",
  },
  dark: {
    base: "bg-[#1a1a1a] text-white dark:border dark:border-white/15 shadow-md",
    fill: "bg-gradient-to-r from-[#b820e6] to-[#da7d20]",
    label: "",
    iconWrap: "bg-white/15 text-white",
  },
  outline: {
    base: "bg-transparent border border-gray-300 text-gray-900 hover:border-transparent dark:border-pink-500 dark:text-white",
    fill: "bg-gradient-to-r from-[#b820e6] to-[#da7d20]",
    label: "transition-colors duration-300 group-hover:text-white",
    iconWrap:
      "bg-black/10 text-gray-900 group-hover:bg-white/20 group-hover:text-white dark:bg-white/15 dark:text-white transition-colors duration-300",
  },
};

const AnimatedButton = ({
  label,
  to,
  href,
  external = false,
  variant = "gradient",
  icon: Icon,
  className = "",
  linkClassName = "",
}) => {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.gradient;

  const inner = (
    <motion.span
      initial="rest"
      whileHover="hover"
      whileTap={{ scale: 0.96 }}
      className={`group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full ${styles.base} px-6 sm:px-7 py-3 text-sm sm:text-[15px] font-semibold tracking-wider select-none cursor-pointer transition-colors duration-300 ${className}`}
    >
      {/* Animated bottom-to-top fill */}
      <motion.span
        variants={BUTTON_FILL.variants}
        transition={BUTTON_FILL.transition}
        className={`absolute inset-0 ${styles.fill} origin-bottom rounded-full`}
      />

      {/* Diagonal shine sweep */}
      <motion.span
        variants={BUTTON_SHINE.variants}
        transition={BUTTON_SHINE.transition}
        className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white to-transparent skew-x-[-20deg] pointer-events-none"
      />

      <span className={`relative z-10 ${styles.label}`}>{label}</span>

      {Icon && (
        <motion.span
          variants={BUTTON_ARROW.variants}
          transition={BUTTON_ARROW.transition}
          className={`relative z-10 flex items-center justify-center w-6 h-6 rounded-full ${styles.iconWrap}`}
        >
          <Icon className="w-3.5 h-3.5" />
        </motion.span>
      )}
    </motion.span>
  );

  if (external && href) {
    return (
      <a
        href={safeUrl(href)}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link to={to} className={linkClassName}>
      {inner}
    </Link>
  );
};

AnimatedButton.propTypes = {
  label: PropTypes.string.isRequired,
  to: PropTypes.string,
  href: PropTypes.string,
  external: PropTypes.bool,
  variant: PropTypes.oneOf(["gradient", "dark", "outline"]),
  icon: PropTypes.elementType,
  className: PropTypes.string,
  linkClassName: PropTypes.string,
};

export default AnimatedButton;
