import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import ArticlesSectionCard from "./ArticlesSectionCard";
import { useNavigate } from "react-router-dom";
import { getAllArticles, ARTICLES_ENDPOINT } from "@/api/article.api";
import { useCachedQuery } from "@/hooks/useCachedQuery";
import Loader from "@/components/loader/Loader";

const ArticlesSection = () => {
  const navigate = useNavigate();
  const { data: allArticles, loading } = useCachedQuery({
    endpoint: ARTICLES_ENDPOINT,
    fetcher: getAllArticles,
    select: (res) => res?.data?.articles || [],
    fallback: [],
  });

  const settings = {
    dots: true,
    infinite: true,
    speed: 600,
    slidesToShow: 4,
    slidesToScroll: 1,
    arrows: true,
    autoplay: true,
    autoplaySpeed: 3000,
    cssEase: "ease-in-out",
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 4 } },
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 1 } },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          arrows: false,
          dots: true,
        },
      },
    ],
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
    <section className="pb-24">
      <h2 className="text-center text-3xl font-Ove">
        My Articles Post
      </h2>

      <p className="text-center max-w-2xl mx-auto mt-5 mb-12 font-Ove">
        Here are some of my articles that I have written.
      </p>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <Slider {...settings}>
          {allArticles.map((article) => (
            <div key={article._id} className="px-3">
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
