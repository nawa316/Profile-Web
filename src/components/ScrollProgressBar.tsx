"use client";
import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      data-scroll-progress
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#6b8af6] via-sky-400 to-violet-500 origin-left z-[60] shadow-[0_0_10px_rgba(107,138,246,0.55)]"
      style={{ scaleX }}
    />
  );
}
