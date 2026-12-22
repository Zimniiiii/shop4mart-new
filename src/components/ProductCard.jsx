import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

// The arrow now opens the product page, so the customer must pick a size
// and quality before adding to the bag. `onAdd` is no longer used here.
export default function ProductCard({ product }) {
  const hasPrice = Number(product.price) > 0;

  return (
    <motion.article
      className="product-card"
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Link to={`/product/${product.id}`} className="product-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width="500"
          height="600"
        />
        {product.tag && <span className="product-tag">{product.tag}</span>}
      </Link>

      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>
            {hasPrice
              ? `From ₹${Number(product.price).toLocaleString("en-IN")}`
              : "Price on request"}
          </p>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="round-arrow"
          aria-label={`View ${product.name}`}
        >
          <ArrowUpRight size={18} />
        </Link>
      </div>
    </motion.article>
  );
}