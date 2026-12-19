import { useEffect } from "react";
import { motion } from "framer-motion";
import "./Intro.css";

function Intro({ onComplete }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3200);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="intro-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="intro-top">
        <span>SHOP4MART®</span>
        <span>EST. STREET CULTURE</span>
      </div>

      <div className="intro-panels">
        <motion.div
          className="intro-panel panel-one"
          initial={{ y: "-110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span>01</span>
          <b>STREET</b>
        </motion.div>

        <motion.div
          className="intro-panel panel-two"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <span>02</span>
          <b>CULTURE</b>
        </motion.div>

        <motion.div
          className="intro-panel panel-three"
          initial={{ y: "-110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <span>03</span>
          <b>STYLE</b>
        </motion.div>
      </div>

      <motion.div
        className="intro-title"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.8 }}
      >
        SHOP4MART<span>®</span>
      </motion.div>

      <motion.p
        className="intro-tagline"
        initial={{ opacity: 0, letterSpacing: "2px" }}
        animate={{ opacity: 1, letterSpacing: "6px" }}
        transition={{ duration: 0.8, delay: 1.4 }}
      >
        THE CULTURE OF EVERYDAY
      </motion.p>

      <div className="intro-bottom">
        <span>NOTHING BASIC.</span>
        <span>JUST YOUR STYLE.</span>
      </div>
    </motion.div>
  );
}

export default Intro;