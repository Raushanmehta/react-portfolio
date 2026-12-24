import { Code, Facebook, Github, Instagram, Linkedin } from "lucide-react";
import { getMyProfile, PROFILE_ENDPOINT } from "@/api/user.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import { safeUrl } from "@/lib/sanitize";

const SOCIAL_LINKS = [
  { key: "linkedInURL", icon: Linkedin, hover: "hover:text-blue-600" },
  { key: "githubURL", icon: Github, hover: "hover:text-black" },
  { key: "leetcodeURL", icon: Code, hover: "hover:text-orange-500" },
  { key: "facebookURL", icon: Facebook, hover: "hover:text-blue-600" },
  { key: "instagramURL", icon: Instagram, hover: "hover:text-yellow-500" },
];

const Footer = () => {
  const { data: user, loading } = useCachedQuery({
    endpoint: PROFILE_ENDPOINT,
    fetcher: getMyProfile,
    select: (res) => res?.data?.user || null,
  });

  if (loading) {
    return <p className="text-center py-6">Loading...</p>;
  }

  return (
    <footer className="w-full shadow-md py-6 text-center flex flex-col items-center">
      {/* SOCIAL ICONS */}
      <div className="flex flex-wrap justify-center gap-6 mb-10">
        {SOCIAL_LINKS.map(({ key, icon: Icon, hover }) => {
          const url = user?.[key];
          if (!url) return null;
          return (
            <a
              key={key}
              href={safeUrl(url)}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center h-16 w-16 text-pink-500 ${hover} hover:-translate-y-1 duration-500 shadow-md rounded-full`}
            >
              <Icon className="h-8 w-8" />
            </a>
          );
        })}
      </div>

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
