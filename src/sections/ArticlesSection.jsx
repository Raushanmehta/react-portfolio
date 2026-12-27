import { useEffect, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ArticlesSectionCard from "./ArticlesSectionCard";
import { useNavigate } from "react-router-dom";
import { getAllArticles, ARTICLES_ENDPOINT } from "@/api/article.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import Loader from "@/components/loader/Loader";

const getSlidesToShow = (width) => {
  if (width < 768) return 1; // Mobile / sm: strictly 1 card at a time
  if (width < 1024) return 2; // Tablet (md)
  if (width < 1280) return 3; // Laptop (lg)
  return 4; // Desktop (xl+)
};

const ArticlesSection = () => {
  const navigate = useNavigate();
  const [slidesToShow, setSlidesToShow] = useState(() =>
    typeof window !== "undefined" ? getSlidesToShow(window.innerWidth) : 1
  );

  useEffect(() => {
    const onResize = () => setSlidesToShow(getSlidesToShow(window.innerWidth));
    onResize();
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const { data: allArticles, loading } = useCachedQuery({
    endpoint: ARTICLES_ENDPOINT,
    fetcher: getAllArticles,
    select: (res) => res?.data?.articles || [],
    fallback: [],
  });

  const isSingle = slidesToShow === 1;
  const visibleCount = Math.min(slidesToShow, Math.max(1, allArticles.length));

  const settings = {
    dots: true,
    infinite: allArticles.length > visibleCount,
    speed: 600,
    slidesToShow: visibleCount,
    slidesToScroll: 1,
    arrows: !isSingle,
    autoplay: allArticles.length > visibleCount,
    autoplaySpeed: 3000,
    cssEase: "ease-in-out",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader />
      </div>
    );
  }

  if (allArticles.length === 0) {
    return <p className="text-center py-10 text-gray-500">No articles found</p>;
  }

  return (
    <section className="w-full px-[6%] md:px-[12%] pb-24 overflow-hidden">
      <h2 className="text-center text-3xl font-Ove">
        My Articles Post
      </h2>

      <p className="text-center max-w-2xl mx-auto mt-5 mb-12 font-Ove">
        Here are some of my articles that I have written.
      </p>

      <div className="w-full -mx-2 sm:-mx-3">
        <Slider key={`articles-slider-${visibleCount}`} {...settings}>
          {allArticles.map((article) => (
            <div key={article._id} className={isSingle ? "px-1" : "px-2 sm:px-3"}>
              <ArticlesSectionCard
                article={article}
                onClick={() => navigate(`/article/${article.slug}`)}
              />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default ArticlesSection;
