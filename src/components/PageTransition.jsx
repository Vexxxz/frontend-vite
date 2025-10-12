import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageTransition } from "../hooks/PageTransition";
import { pageVariants } from "../utils/PageTransition";

const PageTransitions = ({ children }) => {
  const { transitionType, location } = PageTransition();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageVariants[transitionType]}
        style={{
          position: "relative",
          width: "100%",
          minHeight: "100vh",
        }}
        onAnimationStart={() => {
          document.body.style.overflow = "hidden";
        }}
        onAnimationComplete={() => {
          document.body.style.overflow = "auto";
        }}>
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default PageTransitions;
