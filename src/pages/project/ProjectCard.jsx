import { Link } from "react-router-dom";
import PropTypes from "prop-types";

const ProjectCard = ({ project }) => {
  return (
    <div
      className="aspect-[14/10] border bg-no-repeat bg-cover bg-center rounded-lg relative cursor-pointer group dark:text-black"
      style={{
        backgroundImage: `url(${
          project?.projectBanner?.url || "https://via.placeholder.com/400"
        })`,
      }}
    >
      <Link
        to={`/project/${project?._id}`}
        className="bg-white w-10/12 rounded-md absolute bottom-4 left-1/2 -translate-x-1/2 py-2.5 px-4 flex items-center justify-between gap-3 transition-all duration-500 group-hover:bottom-5"
      >
        <div className="min-w-0">
          <h3 className="font-semibold truncate">
            {project?.title || "Untitled"}
          </h3>
          <p className="text-sm text-gray-700 truncate">
            {project?.stack || "N/A"}
          </p>
        </div>

        <div className="border rounded-full border-black w-9 aspect-square shrink-0 flex items-center justify-center shadow-[2px_2px_0_#000] group-hover:bg-pink-500 transition">
          <img
            src="/assets/send-icon.png"
            alt="Open"
            loading="lazy"
            decoding="async"
            className="w-5"
          />
        </div>
      </Link>
    </div>
  );
};

ProjectCard.propTypes = {
  project: PropTypes.shape({
    _id: PropTypes.string,
    title: PropTypes.string,
    stack: PropTypes.string,
    projectLink: PropTypes.string,
    technologies: PropTypes.string,
    projectBanner: PropTypes.shape({
      url: PropTypes.string,
    }),
  }),
};

export default ProjectCard;
