import Hero from "../sections/HeroSection"
import Service from "../sections/ServiceSection"
import ProcessSection from "../sections/ProcessSection"
import GetTouch from "@/components/GetTouch"
import ProjectSection from "@/sections/ProjectSection"
import CTASection from "@/sections/CTASection"
import TimelineSection from "@/sections/TimelineSection"
import ArticlesSection from "@/sections/ArticlesSection"
import Snowfall from "react-snowfall"
import { useSEO } from "@/hooks/useSEO"


const Home = () => {
  useSEO({
    title: "Raushan Mehta | Full Stack Engineer | Software Engineer",
    description:
      "Official portfolio of Raushan Mehta — Full Stack Engineer specializing in React.js, Next.js, Node.js, Express.js, Java, Spring Boot, REST APIs, MySQL, and MongoDB.",
    path: "/",
  })

  return (
    <>
      <Snowfall />
      <Hero />
      <TimelineSection />
      <Service />
      <ProcessSection />
      <ProjectSection />
      <ArticlesSection />
      <CTASection />
      <GetTouch />
    </>
  )
}

export default Home
