"use client";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";

export default function CTASection() {
  const navigate = useNavigate();
  return (
    <section className="w-full px-[6%] md:px-[12%] mb-16">
      <motion.div
        className="
          w-full
          py-14 sm:py-16
          px-6 sm:px-12 md:px-16
          flex
          flex-col
          md:flex-row
          max-md:gap-6
          items-center
          justify-between
          text-left
          bg-gradient-to-b from-pink-900 to-pink-950
          rounded-2xl
          text-white"
        initial={{ y: 120, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Text */}
        <div>
          <motion.h1
            className="
              text-4xl
              md:text-[46px]
              md:leading-tight
              font-semibold
              bg-gradient-to-r from-white to-pink-400
              text-transparent
              bg-clip-text"
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            Let’s Create Something Impactful
          </motion.h1>

          <motion.p
            className="
              bg-gradient-to-r from-white to-pink-400
              text-transparent
              bg-clip-text
              text-lg
              mt-2"
            initial={{ y: 40, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.7, ease: "easeOut" }}
          >
            I’m a passionate software developer open to full-time opportunities, remote roles, and relocation for the right challenge.
          </motion.p>
        </div>

        {/* Button */}
        <motion.button
          className="
            px-12
            py-3
            text-slate-800
            bg-white
            hover:bg-slate-200
            rounded-full
            text-sm
            shrink-0
            mt-6
            md:mt-0"
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.3 }}
          onClick={() => navigate("/contact")}
        >
          Get Started
        </motion.button>
      </motion.div>
    </section>
  );
}
