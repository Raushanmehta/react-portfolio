import { getAllSkills, SKILLS_ENDPOINT } from "@/api/skill.api";
import { getAllTimelines, TIMELINES_ENDPOINT } from "@/api/timeline.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import Loader from "@/components/loader/Loader";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const TimelineSection = () => {
  const [activeTab, setActiveTab] = useState("experience");
  const { data: skills, loading: skillsLoading } = useCachedQuery({
    endpoint: SKILLS_ENDPOINT,
    fetcher: getAllSkills,
    select: (res) => res?.data?.skills || [],
    fallback: [],
  });
  const { data: timeline, loading: timelineLoading } = useCachedQuery({
    endpoint: TIMELINES_ENDPOINT,
    fetcher: getAllTimelines,
    select: (res) => res?.data?.timelines || [],
    fallback: [],
  });
  const loading = skillsLoading || timelineLoading;

  const filteredTimeline = useMemo(() => {
    return (timeline || [])
      .filter((item) => item.type?.toLowerCase() === activeTab)
      .sort((a, b) => new Date(b.timeline?.to) - new Date(a.timeline?.to));
  }, [timeline, activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <section className="w-full px-[6%] md:px-[12%] py-10">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <h1 className="text-4xl font-Ove mb-4">Skills & Experience</h1>
        <p className="text-gray-500 max-w-xl mb-12 font-Ove">
          Targeting Software Developer roles with an organization of high repute with a scope of improving knowledge and further career growth.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="flex w-full max-w-lg border-2 border-blue-500 rounded-xl overflow-hidden mb-10">
            <button
              onClick={() => setActiveTab("experience")}
              className={`w-1/2 py-4 font-medium transition-colors ${
                activeTab === "experience" ? "bg-blue-500 text-white" : ""
              }`}
            >
              Experience
            </button>
            <button
              onClick={() => setActiveTab("education")}
              className={`w-1/2 py-4 font-medium transition-colors ${
                activeTab === "education" ? "bg-blue-500 text-white" : ""
              }`}
            >
              Education
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {filteredTimeline.map((item, index) => (
              <motion.div
                key={item._id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="space-y-1"
              >
                <h3 className="font-semibold text-lg font-Ove">
                  {item.title}
                  {index === 0 && (
                    <span className="ml-3 text-xs bg-pink-500 text-white px-2 py-1 rounded">
                      Latest
                    </span>
                  )}
                </h3>
                <p className="text-pink-600 font-Ove">{item.position}</p>
                {item.marks && <p className="text-gray-500 font-Ove">{item.marks}</p>}
                <p className="text-gray-500 font-Ove">
                  {item.timeline?.from} - {item.timeline?.to}
                </p>
                <p className="text-gray-500 text-sm font-Ove">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <h2 className="text-2xl font-Ove mb-8">My Skills</h2>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-x-10 gap-y-6">
            {skills.map((skill, index) => (
              <motion.div
                key={skill._id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="text-center"
              >
                <img
                  src={skill?.svg?.url}
                  alt={skill.title}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-12 mx-auto object-contain rounded-full cursor-pointer hover:-translate-y-2 duration-500"
                />
                <p className="mt-2 font-medium text-sm font-Ove">{skill.title}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TimelineSection;
