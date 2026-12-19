import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";

export default function ProductCard({ product, onAdd }) {
  return <motion.article className="product-card" whileHover={{ y: -5 }} transition={{ duration: .2 }}>
    <Link to={`/product/${product.id}`} className="product-image"><img src={product.image} alt={product.name}/><span className="product-tag">{product.tag}</span></Link>
    <div className="product-info"><div><h3>{product.name}</h3><p>From ₹{product.price.toLocaleString("en-IN")}</p></div><button className="round-arrow" onClick={()=>onAdd(product)} aria-label={`Add ${product.name}`}><ArrowUpRight size={18}/></button></div>
  </motion.article>;
}
