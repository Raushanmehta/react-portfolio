import { useState } from "react";
import { motion } from "motion/react";
import Loader from "@/components/loader/Loader";
import { getMyProfile, PROFILE_ENDPOINT } from "@/api/user.api";
import { getAllApplications, APPLICATION_ENDPOINT } from "@/api/application.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import { useSEO } from "@/hooks/useSEO";

const data = [
  {
    name: "Languages",
    icon1: "./assets/code-icon.png",
    icon2: "./assets/code-icon-dark.png",
    link: "/skills",
    description: "Core Java, Java, Spring Boot, JavaScript React Js, Next Js & more...",
  },
  {
    name: "Education",
    icon1: "./assets/edu-icon.png",
    icon2: "./assets/edu-icon-dark.png",
    link: "/timeline",
    description: "B.Tech in Computer Engineering",
  },
  {
    name: "Projects",
    icon1: "./assets/project-icon.png",
    icon2: "./assets/project-icon-dark.png",
    link: "/project",
    description: "Built more than 5 projects",
  },
];



const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" },
  },
};

const card = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const Abouts = () => {
  useSEO({
    title: "About | Raushan Mehta — Full Stack Engineer",
    description:
      "Learn about Raushan Mehta's background, engineering skills, education, tools, and full stack software development experience.",
    path: "/about",
  });

  const [showFull, setShowFull] = useState(false);

  const { data: user, loading: userLoading, error: userError } = useCachedQuery({
    endpoint: PROFILE_ENDPOINT,
    fetcher: getMyProfile,
    select: (res) => res?.data?.user || {},
    fallback: {},
  });

  const { data: application, loading: appsLoading, error: appsError } = useCachedQuery({
    endpoint: APPLICATION_ENDPOINT,
    fetcher: getAllApplications,
    select: (res) => res?.data?.softwareApplications || [],
    fallback: [],
  });

  const loading = userLoading || appsLoading;
  const error = userError || appsError ? "Failed to load data" : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center text-red-500 mt-10">
        {error}
      </p>
    );
  }

  return (
    <motion.section
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      className="w-full px-[6%] md:px-[12%] py-10  scroll-mt-20 mt-8 md:mt-16 "
    >
      {/* Title */}
      <motion.h2
        variants={item}
        className="text-center font-Ove text-xl md:text-3xl"
      >
        About me
      </motion.h2>

      <div className="flex w-full flex-col lg:flex-row items-start lg:items-start gap-12 lg:gap-20 my-12 lg:my-20">
        {/* Avatar */}
        <motion.div variants={item} className="max-w-max mx-auto relative">
          <motion.img
            src={user?.avatar?.url || "/default-avatar.png"}
            alt="Avatar"
            className="w-64 sm:w-80 aspect-square object-cover rounded-3xl max-w-none"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          />

          <motion.div
            className="bg-white w-1/2 aspect-square absolute right-0 bottom-0 rounded-full translate-x-1/4 translate-y-1/3 shadow-[0_4px_55px_rgba(149,0,162,0.15)] flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
          >
            <svg
              viewBox="0 0 120 120"
              className="w-full h-full animate-spin [animation-duration:5s]"
              role="img"
              aria-label="Full Stack Engineer"
            >
              <defs>
                <path
                  id="full-stack-engineer-arc"
                  d="M 60,102 A 42,42 0 1,1 60,18 A 42,42 0 1,1 60,102"
                />
              </defs>
              <text
                fill="#404040"
                fontSize="13.2"
                fontWeight="400"
                letterSpacing="1.6"
                style={{ fontFamily: "'Ovo', Georgia, serif" }}
              >
                <textPath
                  href="#full-stack-engineer-arc"
                  startOffset="50%"
                  textAnchor="middle"
                >
                  FULL STACK ENGINEER
                </textPath>
              </text>
            </svg>
            <img
              src="./assets/dev-icon.png"
              alt=""
              className="w-1/4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          </motion.div>
        </motion.div>

        {/* Content */}
        <motion.div variants={container} className="flex-1">
          <div className="mb-10 max-w-2xl">
            <motion.div
              initial={false}
              animate={{ height: showFull ? "auto" : "7.5rem" }} // Roughly 5 lines
              transition={{ duration: 0.5, ease: [0.04, 0.62, 0.23, 0.98] }}
              className="overflow-hidden relative"
            >
              <p className="font-Ove text-gray-700 leading-relaxed">
                {user?.aboutMe || "No description provided."}
              </p>
              {!showFull && user?.aboutMe && (
                <div className="absolute bottom-0 left-0 w-full h-8  pointer-events-none" />
              )}
            </motion.div>

            {user?.aboutMe && user.aboutMe.length > 200 && (
              <button
                onClick={() => setShowFull(!showFull)}
                className="text-primary font-medium mt-4 cursor-pointer transition-all"
              >
                {showFull ? "Show Less" : "Show More..."}
              </button>
            )}
          </div>

          {/* Info Cards */}
          <motion.ul
            variants={container}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl"
          >
            {data.map((d) => (
              <motion.li
                key={d.name}
                variants={card}
                whileHover={{ y: -6 }}
                className="border border-gray-300 dark:border-white/30 rounded-xl p-6 cursor-pointer hover:bg-lightHover dark:hover:bg-darkHover/50"
              >
                <img src={d.icon1} alt="" className="w-10 mt-3 dark:hidden" />
                <img src={d.icon2} alt="" className="w-10 mt-3 hidden dark:block" />
                <a
                  href={d.link}
                  className="my-4 font-semibold text-gray-700 dark:text-white block"
                >
                  {d.name}
                </a>
                <p className="text-gray-600 text-sm dark:text-white/80">
                  {d.description}
                </p>
              </motion.li>
            ))}
          </motion.ul>

          {/* Tools */}
          <motion.h4
            variants={item}
            className="my-6 text-gray-700 font-Ove dark:text-white/80"
          >
            Tools I use
          </motion.h4>

          <motion.ul
            variants={container}
            className="grid grid-cols-4 sm:grid-cols-8 gap-4"
          >
            {application.map((el) => {
              const toolName = el.name || el.title || "Tool";
              return (
                <motion.li
                  key={el._id}
                  variants={card}
                  whileHover={{ y: -4, scale: 1.05 }}
                  tabIndex={0}
                  aria-label={toolName}
                  className="group relative flex items-center justify-center w-12 sm:w-14 aspect-square border border-gray-300 dark:border-white/30 rounded-lg cursor-pointer hover:z-20 focus-visible:z-20 outline-none"
                >
                  {/* Floating label matching Footer social icons */}
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gray-900 dark:bg-white px-2 py-0.5 text-[11px] font-medium text-white dark:text-gray-900 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 shadow-sm z-20">
                    {toolName}
                  </span>
                  <img
                    src={el.svg?.url || ""}
                    alt={toolName}
                    loading="lazy"
                    decoding="async"
                    className="w-5 sm:w-7"
                  />
                </motion.li>
              );
            })}
          </motion.ul>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Abouts;
