import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { products } from "../data/products";
import "./HeroSlider.css";

function HeroSlider() {
  const featured = products.slice(0, 5);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);

  const nextSlide = () => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % featured.length);
  };

  const previousSlide = () => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + featured.length) % featured.length);
  };

  useEffect(() => {
    if (featured.length <= 1) return;

    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % featured.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [featured.length]);

  if (!featured.length) return null;

  const product = featured[current];

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 90 : -90,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? -90 : 90,
      opacity: 0,
    }),
  };

  return (
    <section className="manga-hero">
      <div className="manga-hero-texture" />

      <div className="manga-hero-top">
        <span>SHOP4MART® / STREET CULTURE</span>
        <span>EST. FOR THE BOLD — 001</span>
      </div>

      <div className="manga-hero-content">
        <div className="manga-hero-copy">
          <p className="manga-eyebrow">THE NEW ROTATION</p>

          <h1>
            NOT JUST
            <br />
            <span>FOOTWEAR.</span>
            <br />
            A STATEMENT.
          </h1>

          <p className="manga-description">
            Your everyday rotation, redefined. Discover the pairs
            that make the whole fit.
          </p>

          <Link to="/shop/all" className="manga-shop-button">
            EXPLORE THE COLLECTION <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="manga-product-stage">
          <div className="manga-product-index">
            0{current + 1} <span>/ 0{featured.length}</span>
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={product.id}
              className="manga-product-slide"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.55, ease: "easeInOut" }}
            >
              <Link to={`/product/${product.id}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="manga-product-image"
                />
              </Link>

              <div className="manga-product-info">
                <div>
                  <span>FEATURED PAIR</span>
                  <h2>{product.name}</h2>
                  <p>₹{product.price.toLocaleString("en-IN")}</p>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  className="manga-product-link"
                  aria-label={`View ${product.name}`}
                >
                  <ArrowUpRight />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="manga-slider-controls">
            <button onClick={previousSlide} aria-label="Previous shoe">
              <ChevronLeft />
            </button>

            <div className="manga-slider-dots">
              {featured.map((item, index) => (
                <button
                  key={item.id}
                  className={current === index ? "active" : ""}
                  onClick={() => {
                    setDirection(index > current ? 1 : -1);
                    setCurrent(index);
                  }}
                  aria-label={`Show shoe ${index + 1}`}
                />
              ))}
            </div>

            <button onClick={nextSlide} aria-label="Next shoe">
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>

      <div className="manga-hero-bottom">
        <span>WALK YOUR OWN PANEL.</span>
        <span>SCROLL TO EXPLORE ↓</span>
      </div>
    </section>
  );
}

export default HeroSlider;