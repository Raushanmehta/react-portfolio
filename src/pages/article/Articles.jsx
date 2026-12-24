import { useParams, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import ArticlesDetails from "./ArticlesDetails";
import ArticleRecent from "./ArticleRecent";
import Loader from "@/components/loader/Loader";
import {
  getAllArticles,
  getArticleBySlug,
  ARTICLES_ENDPOINT,
  getArticleEndpoint,
} from "@/api/article.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import { useSEO, SITE_URL } from "@/hooks/useSEO";

const item = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.7, easing: "ease-out" },
};

const Articles = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const { data: allArticles } = useCachedQuery({
    endpoint: ARTICLES_ENDPOINT,
    fetcher: getAllArticles,
    select: (res) => res?.data?.articles || [],
    fallback: [],
  });

  const { data: currentArticle, loading, error } = useCachedQuery({
    endpoint: slug ? getArticleEndpoint(slug) : null,
    fetcher: () => getArticleBySlug(slug),
    select: (res) => res?.data?.article || null,
    enabled: Boolean(slug),
  });

  useSEO({
    title: currentArticle
      ? `${currentArticle.metaTitle || currentArticle.title} | Raushan Mehta`
      : "Article | Raushan Mehta",
    description:
      currentArticle?.metaDescription ||
      currentArticle?.excerpt ||
      "Read technical engineering articles and tutorials by Raushan Mehta.",
    path: slug ? `/article/${slug}` : "/",
    type: "article",
    image: currentArticle?.featuredImages?.[0]?.url,
    jsonLd: currentArticle
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: currentArticle.title,
          description: currentArticle.metaDescription || currentArticle.excerpt,
          image: currentArticle.featuredImages?.[0]?.url || undefined,
          datePublished: currentArticle.createdAt,
          dateModified: currentArticle.updatedAt || currentArticle.createdAt,
          author: {
            "@type": "Person",
            name: currentArticle.author || "Raushan Mehta",
            url: `${SITE_URL}/`,
          },
          publisher: {
            "@type": "Person",
            name: "Raushan Mehta",
            url: `${SITE_URL}/`,
          },
          mainEntityOfPage: `${SITE_URL}/article/${slug}`,
          keywords: Array.isArray(currentArticle.tags)
            ? currentArticle.tags.join(", ")
            : undefined,
        }
      : null,
  });

  const related = currentArticle
    ? allArticles.filter(
        (a) => a.category === currentArticle.category && a._id !== currentArticle._id
      )
    : [];

  const handleSelectArticle = (article) => {
    navigate(`/article/${article.slug}`);
  };

  if (allArticles.length === 0 && loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  if (error && !currentArticle) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl font-medium text-red-500">Article not found</p>
      </div>
    );
  }

  return (
    <motion.section
      initial="initial"
      whileInView="whileInView"
      viewport={{ once: true }}
      className="w-full px-[6%] md:px-[12%] py-10 scroll-mt-20 mt-8 md:mt-16"
    >
      <motion.h2
        variants={item}
        className="text-center font-Ove text-xl md:text-3xl mb-10"
      >
      Article        
      </motion.h2>

      <div className="flex w-full flex-col lg:flex-row items-start gap-10 my-10">
        <ArticlesDetails article={currentArticle} related={related} loading={loading} />

        <ArticleRecent
          recent={allArticles}
          onSelectArticle={handleSelectArticle}
        />
      </div>
    </motion.section>
  )
}

export default Articles
