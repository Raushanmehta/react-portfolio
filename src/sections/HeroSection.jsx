import { ArrowUpRight, HandHeart } from "lucide-react";
import { motion } from "motion/react";
import AnimatedButton from "@/components/AnimatedButton";
import { getMyProfile, PROFILE_ENDPOINT } from "@/api/user.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.3,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: "easeOut",
    },
  },
};

const HeroSection = () => {
  const { data: user } = useCachedQuery({
    endpoint: PROFILE_ENDPOINT,
    fetcher: getMyProfile,
    select: (res) => res?.data?.user || {},
    fallback: {},
  });

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="w-11/12 max-w-3xl mx-auto h-screen flex flex-col 
      items-center justify-center text-center gap-5 "
    >
      {/* Avatar */}
      <motion.img
        variants={item}
        src={user?.avatar?.url || "/default-avatar.png"}
        alt="avatar"
        className="w-32 h-32 rounded-full lg:mt-10"
      />

      {/* Greeting */}
      <motion.h3
        variants={item}
        className="flex items-center gap-2 text-xl md:text-2xl font-Ove"
      >
        Hi! I&apos;m {user?.fullName || "John Doe"} <HandHeart />
      </motion.h3>

      {/* Title */}
      <motion.h1
        variants={item}
        className="text-3xl sm:text-6xl lg:text-[66px] font-Ove leading-tight"
      >
        Software Developer based in India
      </motion.h1>

      {/* Description */}
      <motion.p
        variants={item}
        className="max-w-2xl font-Ove text-gray-600 dark:text-gray-300"
      >
        I am a Software Developer from Noida, India with experience building
        modern, scalable, and performance-focused applications.
      </motion.p>

      {/* Actions */}
      <motion.div
        variants={item}
        className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-6"
      >
        <AnimatedButton
          label="Hire me"
          to="/contact"
          variant="gradient"
          icon={ArrowUpRight}
        />

        {user?.resume?.url && (
          <AnimatedButton
            label="Resume"
            href={user.resume.url}
            external
            variant="gradient"
            icon={ArrowUpRight}
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export default HeroSection;
