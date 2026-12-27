import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";

const STACK_OPTIONS = ["All", "Web", "Android", "Wordpress"];

const ProjectFilter = ({
  selectedStack,
  onStackChange,
  search,
  onSearchChange,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelect = (value) => {
    onStackChange(value);
    setIsOpen(false);
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* LEFT SIDE – SEARCH */}
      <div className="relative w-full sm:w-72 md:w-80">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
          aria-hidden="true"
        />
        <Input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search projects"
          className="h-10 pl-10 pr-9 rounded-lg border-2 border-[#228BE6] bg-white dark:bg-[#0F172A] focus-visible:ring-[#228BE6]/30"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/10 dark:hover:text-white transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* RIGHT SIDE – ZERO-SHIFT FILTER DROPDOWN */}
      <div ref={dropdownRef} className="relative w-full sm:w-[200px]">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border-2 border-[#228BE6] bg-white dark:bg-[#0F172A] px-3 text-sm font-medium text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-[#228BE6]/30 transition"
        >
          <span className="flex items-center gap-2 truncate">
            <SlidersHorizontal className="h-4 w-4 text-[#228BE6] shrink-0" />
            <span className="truncate">
              {selectedStack === "All" ? "Filter: All" : selectedStack}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-gray-500 shrink-0 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.ul
              role="listbox"
              aria-label="Filter projects by stack"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="absolute right-0 left-0 sm:left-auto mt-2 z-40 w-full sm:w-[200px] rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#0F172A] shadow-lg p-1.5"
            >
              {STACK_OPTIONS.map((option) => {
                const isSelected = selectedStack === option;
                return (
                  <li key={option} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(option)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                        isSelected
                          ? "bg-[#228BE6]/10 text-[#228BE6] font-semibold"
                          : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5"
                      }`}
                    >
                      <span>{option}</span>
                      {isSelected && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

ProjectFilter.propTypes = {
  selectedStack: PropTypes.string.isRequired,
  onStackChange: PropTypes.func.isRequired,
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
};

export default ProjectFilter;
