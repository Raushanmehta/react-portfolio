import { Link } from "react-router-dom";
import { getAllProjects, PROJECTS_ENDPOINT } from "@/api/project.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import Loader from "@/components/loader/Loader";
import ProjectCard from "@/pages/project/ProjectCard";

const ProjectSection = () => {
  const { data: projects, loading, error } = useCachedQuery({
    endpoint: PROJECTS_ENDPOINT,
    fetcher: getAllProjects,
    select: (res) => [...(res?.data?.projects ?? [])].reverse(),
    fallback: [],
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center py-20 text-red-500">
        Failed to load projects.
      </p>
    );
  }

  // ✅ Empty state (important)
  if (!projects || projects.length === 0) {
    return (
      <p className="text-center py-20">
        No projects available.
      </p>
    );
  }

  return (
    <div id="work" className="w-full px-[6%] md:px-[12%] py-10 scroll-mt-20">
      <h2 className="text-center text-3xl font-Ove">
        My latest work
      </h2>

      <p className="text-center max-w-2xl mx-auto mt-5 mb-12 font-Ove">
        Welcome to my work section! Here are a few of the projects I&apos;ve worked on.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 my-10 gap-6 dark:text-black">
        {projects.slice(0, 4).map((item) => (
          <ProjectCard key={item._id} project={item} />
        ))}
      </div>

      <Link
        to="/project"
        className="w-max flex items-center justify-center gap-2 text-gray-700 border border-gray-300 dark:border-white/25 hover:bg-slate-100/70 dark:hover:bg-darkHover rounded-full py-2 px-8 mx-auto my-20 duration-300 dark:text-white"
      >
        Show more
      </Link>
    </div>
  );
};

export default ProjectSection;
