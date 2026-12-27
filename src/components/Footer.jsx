import { useRef } from "react";
import PropTypes from "prop-types";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Code, Facebook, Github, Instagram, Linkedin } from "lucide-react";
import { getMyProfile, PROFILE_ENDPOINT } from "@/api/user.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import { safeUrl } from "@/lib/sanitize";

const SOCIAL_LINKS = [
  {
    key: "linkedInURL",
    label: "LinkedIn",
    icon: Linkedin,
    hover: "hover:text-blue-600 dark:hover:text-blue-400",
  },
  {
    key: "githubURL",
    label: "GitHub",
    icon: Github,
    hover: "hover:text-gray-900 dark:hover:text-white",
  },
  {
    key: "leetcodeURL",
    label: "LeetCode",
    icon: Code,
    hover: "hover:text-orange-500 dark:hover:text-orange-400",
  },
  {
    key: "facebookURL",
    label: "Facebook",
    icon: Facebook,
    hover: "hover:text-blue-600 dark:hover:text-blue-400",
  },
  {
    key: "instagramURL",
    label: "Instagram",
    icon: Instagram,
    hover: "hover:text-yellow-500 dark:hover:text-yellow-400",
  },
];

const DockIcon = ({ mouseX, url, label, icon: Icon, hover }) => {
  const ref = useRef(null);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const scaleSync = useTransform(distance, [-140, 0, 140], [1, 1.38, 1]);
  const ySync = useTransform(distance, [-140, 0, 140], [0, -10, 0]);

  const springConfig = { mass: 0.12, stiffness: 210, damping: 16 };
  const scale = useSpring(scaleSync, springConfig);
  const y = useSpring(ySync, springConfig);

  return (
    <div ref={ref} className="relative h-16 w-16 shrink-0 hover:z-20 focus-within:z-20">
      <motion.a
        href={safeUrl(url)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        style={{ scale, y }}
        whileTap={{ scale: 0.94 }}
        className={`group relative flex h-16 w-16 origin-bottom items-center justify-center rounded-full text-pink-500 ${hover} shadow-md bg-white/90 dark:bg-slate-900/90 transition-colors duration-200 will-change-transform`}
      >
        {/* Floating macOS-style label */}
        <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 dark:bg-white px-2 py-0.5 text-[11px] font-medium text-white dark:text-gray-900 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 shadow-sm">
          {label}
        </span>
        <Icon className="h-8 w-8" />
      </motion.a>
    </div>
  );
};

DockIcon.propTypes = {
  mouseX: PropTypes.shape({
    get: PropTypes.func,
    set: PropTypes.func,
  }).isRequired,
  url: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  hover: PropTypes.string.isRequired,
};

const Footer = () => {
  const mouseX = useMotionValue(Infinity);

  const { data: user, loading } = useCachedQuery({
    endpoint: PROFILE_ENDPOINT,
    fetcher: getMyProfile,
    select: (res) => res?.data?.user || null,
  });

  if (loading) {
    return <p className="text-center py-6">Loading...</p>;
  }

  const activeLinks = SOCIAL_LINKS.filter(({ key }) => Boolean(user?.[key]));

  return (
    <footer className="w-full shadow-md py-6 text-center flex flex-col items-center">
      {/* macOS Dock SOCIAL ICONS */}
      {activeLinks.length > 0 && (
        <motion.div
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="flex flex-wrap items-end justify-center gap-6 min-h-[96px] pt-8 mb-10"
        >
          {activeLinks.map(({ key, label, icon, hover }) => (
            <DockIcon
              key={key}
              mouseX={mouseX}
              url={user[key]}
              label={label}
              icon={icon}
              hover={hover}
            />
          ))}
        </motion.div>
      )}

      {/* FOOTER TEXT */}
      <p className="text-gray-500 text-sm">
        <a
          href="https://raushanmehtaadmin.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="cursor-pointer"
        >
          ©
        </a>{" "}
        2026 Raushan Mehta. All rights reserved.{" "}
        <span className="font-semibold">raushanmehta.in</span>
      </p>
    </footer>
  );
};

export default Footer;
