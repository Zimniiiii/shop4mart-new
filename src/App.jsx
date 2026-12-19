import { useEffect, useMemo, useState } from "react";
import { Routes, Route, Link, useParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
} from "lucide-react";

import Header from "./components/Header";
import ProductCard from "./components/ProductCard";
import Footer from "./components/Footer";
import MangaHero from "./components/MangaHero";
import { products } from "./data/products";
import Admin from "./components/Admin";
import { supabase } from "./lib/supabase";

// =====================================
// IMAGE URL HANDLER
// =====================================

function getProductImages(product) {
  let images = [];

  const rawImages =
    product.image_urls ??
    product.images ??
    product.imageUrls ??
    [];

  if (Array.isArray(rawImages)) {
    images = rawImages;
  } else if (typeof rawImages === "string" && rawImages.trim()) {
    try {
      const parsed = JSON.parse(rawImages);

      images = Array.isArray(parsed)
        ? parsed
        : [rawImages];
    } catch {
      const cleaned = rawImages.trim();

      if (cleaned.startsWith("{") && cleaned.endsWith("}")) {
        images = cleaned
          .slice(1, -1)
          .split(",")
          .map((url) => url.replace(/^"|"$/g, "").trim());
      } else {
        images = [cleaned];
      }
    }
  }

  const mainImage =
    product.image_url ||
    product.image ||
    "";

  return [
    ...new Set(
      [mainImage, ...images]
        .filter((image) => typeof image === "string")
        .map((image) => image.trim())
        .filter(Boolean)
    ),
  ];
}

// =====================================
// FORMAT SUPABASE PRODUCT
// =====================================

function formatSupabaseProduct(product, variants = []) {
  const prices = variants
    .map((v) => Number(v.price))
    .filter(Number.isFinite);

  const images = getProductImages(product);

  return {
    id: product.id,
    name: product.name,
    category: product.category || "",
    tag: product.is_trending ? "TRENDING" : "",
    price: prices.length ? Math.min(...prices) : 0,

    image:
      images[0] ||
      "https://placehold.co/500x600/171717/ffffff?text=Shop4Mart",

    images,

    description: product.description || "",

    grades: [
      ...new Set(
        variants.map((v) => v.quality_grade).filter(Boolean)
      ),
    ],

    sizes: [
      ...new Set(
        variants.map((v) => v.size).filter(Boolean)
      ),
    ],

    variants,
  };
}

// =====================================
// HOMEPAGE
// =====================================

function Home({ add }) {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loadingTrending, setLoadingTrending] = useState(true);

  useEffect(() => {
    async function loadTrending() {
      if (!supabase) {
        setLoadingTrending(false);
        return;
      }

      const { data: productsData, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .eq("is_trending", true);

      if (error) {
        console.error("Trending products error:", error);
        setLoadingTrending(false);
        return;
      }

      if (!productsData || productsData.length === 0) {
        setTrendingProducts([]);
        setLoadingTrending(false);
        return;
      }

      const productIds = productsData.map((p) => p.id);

      const { data: variants, error: variantError } = await supabase
        .from("product_variants")
        .select("*")
        .in("product_id", productIds);

      if (variantError) {
        console.error("Variant error:", variantError);
      }

      const formatted = productsData.map((product) => {
        const productVariants = (variants || []).filter(
          (v) => v.product_id === product.id
        );

        return formatSupabaseProduct(product, productVariants);
      });

      setTrendingProducts(formatted);
      setLoadingTrending(false);
    }

    loadTrending();
  }, []);

  return (
    <main>
      <MangaHero />

      {/* SHOP BY CATEGORY */}

      <section className="section categories" id="categories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FIND YOUR LANE / 001</p>
            <h2>
              SHOP BY <em>CATEGORY.</em>
            </h2>
          </div>

          <span className="section-index">
            SELECT YOUR WORLD ↘
          </span>
        </div>

        <div className="category-grid">
          {[
            {
              name: "MEN",
              sub: "THE MENSWEAR EDIT",
              number: "01",
              label: "OWN THE STREETS.",
              to: "/shop/men",
              cls: "men",
            },
            {
              name: "WOMEN",
              sub: "THE WOMENSWEAR EDIT",
              number: "02",
              label: "MAKE YOUR MOVE.",
              to: "/shop/women",
              cls: "women",
            },
            {
              name: "TRENDING",
              sub: "THE CURRENT ROTATION",
              number: "03",
              label: "STAY AHEAD.",
              to: "/shop/trending",
              cls: "trend",
            },
          ].map((category) => (
            <Link
              to={category.to}
              className={`category-tile ${category.cls}`}
              key={category.name}
            >
              <div className="category-topline">
                <span>SHOP4MART®</span>
                <span>VOL. {category.number}</span>
              </div>

              <div className="category-content">
                <span className="category-kicker">
                  {category.sub}
                </span>

                <h3>{category.name}</h3>

                <div className="category-bottom">
                  <span>{category.label}</span>
                  <span className="category-arrow">↗</span>
                </div>
              </div>

              <span className="category-watermark">
                {category.number}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* SHOP BY BRAND */}

      <section className="brand-marquee">
        <div className="brand-marquee-heading">
          <span>THE BRANDS THAT MOVE US</span>
          <span>SHOP BY BRAND ↗</span>
        </div>

        <div className="brand-marquee-window">
          <div className="brand-marquee-track">
            {[1, 2].map((group) => (
              <div className="brand-marquee-group" key={group}>
                {[
                  "NIKE",
                  "ADIDAS",
                  "PUMA",
                  "NEW BALANCE",
                  "CROCS",
                  "CONVERSE",
                  "BIRKENSTOCK",
                  "FORMALS",
                  "OTHERS",
                ].map((brand) => (
                  <Link
                    to="/shop/all"
                    className="brand-marquee-item"
                    key={`${group}-${brand}`}
                    aria-label={`Shop ${brand}`}
                  >
                    {brand}
                    <span>✳</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING PRODUCTS */}

      <section className="section trending-section" id="shop">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE CURRENT ROTATION</p>
            <h2>
              TRENDING <em>NOW</em>
            </h2>
          </div>

          <div className="slider-controls">
            <button
              onClick={() =>
                document.getElementById("trending-track")?.scrollBy({
                  left: -320,
                  behavior: "smooth",
                })
              }
              aria-label="Previous products"
            >
              <ChevronLeft />
            </button>

            <button
              onClick={() =>
                document.getElementById("trending-track")?.scrollBy({
                  left: 320,
                  behavior: "smooth",
                })
              }
              aria-label="Next products"
            >
              <ChevronRight />
            </button>
          </div>
        </div>

        <div className="trending-viewport">
          <div className="trending-track" id="trending-track">
            {loadingTrending ? (
              <p>Loading the latest picks...</p>
            ) : trendingProducts.length === 0 ? (
              <p>No trending products selected yet.</p>
            ) : (
              trendingProducts.map((product) => (
                <div className="trending-card" key={product.id}>
                  <ProductCard
                    product={product}
                    onAdd={add}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* QUALITY CAMPAIGN */}

      <section className="campaign" id="quality">
        <div className="campaign-art">
          <span>QUALITY IS A CHOICE.</span>
        </div>

        <div className="campaign-copy">
          <p className="eyebrow">KNOW WHAT YOU COP</p>

          <h2>
            YOUR STYLE.
            <br />
            <em>YOUR STANDARD.</em>
          </h2>

          <p>
            Explore our collection, compare available quality grades,
            and find the pair that matches your style.
          </p>

          <a className="button" href="/shop">
            SHOP ALL ↗
          </a>
        </div>
      </section>

      {/* NEWSLETTER */}

      <section className="newsletter">
        <p className="eyebrow">THE SHOP4MART FREQUENCY</p>

        <h2>
          JOIN THE <em>CULT.</em>
        </h2>

        <p>
          New drops, fresh edits and updates. Straight to your inbox.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            alert("Thanks for joining Shop4Mart!");
          }}
        >
          <input
            type="email"
            required
            placeholder="Your email address"
          />

          <button type="submit">JOIN ↗</button>
        </form>
      </section>
    </main>
  );
}

// =====================================
// SHOP PAGE
// =====================================

function Shop({ add }) {
  const { category = "all" } = useParams();

  const [shopProducts, setShopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Shop products error:", error);
        setLoading(false);
        return;
      }

      const ids = (data || []).map((p) => p.id);

      let variants = [];

      if (ids.length) {
        const result = await supabase
          .from("product_variants")
          .select("*")
          .in("product_id", ids);

        if (result.error) {
          console.error("Shop variants error:", result.error);
        }

        variants = result.data || [];
      }

      const formatted = (data || []).map((product) =>
        formatSupabaseProduct(
          product,
          variants.filter((v) => v.product_id === product.id)
        )
      );

      setShopProducts(formatted);
      setLoading(false);
    }

    loadProducts();
  }, []);

  const list = shopProducts.filter((product) => {
    if (category === "all") return true;

    if (category === "trending") {
      return product.tag === "TRENDING";
    }

    if (category === "new-drops") {
      return true;
    }

    return product.category.toLowerCase() === category.toLowerCase();
  });

  return (
    <main className="inner-page">
      <p className="eyebrow">SHOP4MART® / COLLECTION</p>

      <h1>{category.replace("-", " ").toUpperCase()}</h1>

      {loading ? (
        <p>Loading collection...</p>
      ) : list.length === 0 ? (
        <p>No products available in this collection yet.</p>
      ) : (
        <div className="product-grid">
          {list.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={add}
            />
          ))}
        </div>
      )}
    </main>
  );
}

// =====================================
// PRODUCT GALLERY BUTTON STYLES
// =====================================

function ProductGallery() {
  return null;
}

// =====================================
// PRODUCT DETAILS PAGE
// =====================================

function Product({ add }) {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [size, setSize] = useState("");
  const [grade, setGrade] = useState("10A");
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setProduct(null);
      setSelectedImage(0);
      setSize("");

      // Check Supabase first so uploaded product images are used.

      if (supabase) {
        const { data: productData, error } = await supabase
          .from("products")
          .select("*")
          .eq("id", id)
          .eq("is_active", true)
          .maybeSingle();

        if (error) {
          console.error("Product loading error:", error);
        }

        if (productData) {
          const { data: variants, error: variantError } = await supabase
            .from("product_variants")
            .select("*")
            .eq("product_id", id);

          if (variantError) {
            console.error("Product variants error:", variantError);
          }

          const formatted = formatSupabaseProduct(
            productData,
            variants || []
          );

          if (!cancelled) {
            setProduct(formatted);
            setGrade(formatted.grades[0] || "10A");
            setSelectedImage(0);
            setLoading(false);
          }

          return;
        }
      }

      // Fall back to static products only if not found in Supabase.

      const staticProduct = products.find(
        (item) => String(item.id) === String(id)
      );

      if (!cancelled) {
        if (staticProduct) {
          const images = getProductImages(staticProduct);

          setProduct({
            ...staticProduct,
            images,
            image:
              images[0] ||
              staticProduct.image ||
              "https://placehold.co/500x600/171717/ffffff?text=Shop4Mart",
          });

          setGrade(staticProduct.grades?.[0] || "10A");
        }

        setLoading(false);
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="inner-page">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="inner-page">
        Product not found.
      </div>
    );
  }

  const selectedVariant = product.variants?.find(
    (v) =>
      String(v.size) === String(size) &&
      v.quality_grade === grade
  );

  const displayPrice = selectedVariant
    ? Number(selectedVariant.price)
    : product.price;

  const galleryImages = product.images?.length
    ? product.images
    : [product.image];

  const safeSelectedImage = Math.min(
    selectedImage,
    galleryImages.length - 1
  );

  return (
    <main className="product-detail">
      <style>{`
        .product-gallery {
          width: 100%;
          min-width: 0;
        }

        .product-gallery-main {
          position: relative;
          width: 100%;
          height: 520px;
          background: #171717;
          overflow: hidden;
        }

        .product-gallery-main > img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .gallery-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border: 1px solid #555;
          border-radius: 50%;
          background: rgba(0,0,0,.8);
          color: white;
          display: grid;
          place-items: center;
          cursor: pointer;
          z-index: 5;
        }

        .gallery-prev {
          left: 15px;
        }

        .gallery-next {
          right: 15px;
        }

        .gallery-arrow:hover {
          background: white;
          color: black;
        }

        .product-gallery-thumbnails {
          display: flex;
          gap: 12px;
          margin-top: 14px;
          overflow-x: auto;
        }

        .product-gallery-thumbnails button {
          flex: 0 0 85px;
          height: 90px;
          padding: 3px;
          border: 1px solid #444;
          background: #171717;
          cursor: pointer;
          opacity: .6;
        }

        .product-gallery-thumbnails button.active {
          border: 2px solid white;
          opacity: 1;
        }

        .product-gallery-thumbnails img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
        }

        .gallery-counter {
          color: #999;
          font-size: 12px;
          margin-top: 8px;
        }

        @media (max-width: 768px) {
          .product-gallery-main {
            height: 380px;
          }
        }
      `}</style>

      {/* PRODUCT IMAGE GALLERY */}

      <div className="product-gallery">
        <div className="product-gallery-main">
          <img
            key={galleryImages[safeSelectedImage]}
            src={galleryImages[safeSelectedImage] || product.image}
            alt={`${product.name} - Image ${safeSelectedImage + 1}`}
            onError={(event) => {
              if (
                event.currentTarget.src !== product.image
              ) {
                event.currentTarget.src = product.image;
              }
            }}
          />

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                className="gallery-arrow gallery-prev"
                onClick={() =>
                  setSelectedImage((current) =>
                    (current - 1 + galleryImages.length) %
                    galleryImages.length
                  )
                }
                aria-label="Previous image"
              >
                <ChevronLeft />
              </button>

              <button
                type="button"
                className="gallery-arrow gallery-next"
                onClick={() =>
                  setSelectedImage((current) =>
                    (current + 1) % galleryImages.length
                  )
                }
                aria-label="Next image"
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>

        {galleryImages.length > 1 && (
          <>
            <div className="product-gallery-thumbnails">
              {galleryImages.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={
                    safeSelectedImage === index ? "active" : ""
                  }
                  onClick={() => setSelectedImage(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                  />
                </button>
              ))}
            </div>

            <p className="gallery-counter">
              IMAGE {safeSelectedImage + 1} / {galleryImages.length}
            </p>
          </>
        )}
      </div>

      {/* PRODUCT INFORMATION */}

      <div>
        <p className="eyebrow">SHOP4MART® / PRODUCT</p>

        <h1>{product.name}</h1>

        <h2>
          ₹{displayPrice.toLocaleString("en-IN")}
        </h2>

        <p>{product.description}</p>

        {product.grades?.length > 0 && (
          <>
            <h4>QUALITY</h4>

            <div className="choice-row">
              {product.grades.map((item) => (
                <button
                  key={item}
                  className={grade === item ? "selected" : ""}
                  onClick={() => setGrade(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </>
        )}

        {product.sizes?.length > 0 && (
          <>
            <h4>SIZE (UK)</h4>

            <div className="choice-row">
              {product.sizes.map((item) => (
                <button
                  key={item}
                  className={size === item ? "selected" : ""}
                  onClick={() => setSize(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </>
        )}

        <button
          className="button button-light"
          onClick={() => {
            if (product.sizes?.length && !size) {
              alert("Please select a size.");
              return;
            }

            if (
              product.variants?.length &&
              !selectedVariant
            ) {
              alert(
                "This size and quality combination is unavailable."
              );
              return;
            }

            add(
              {
                ...product,
                price: displayPrice,
                image:
                  galleryImages[safeSelectedImage] ||
                  product.image,
              },
              { size, grade }
            );
          }}
        >
          ADD TO BAG ↗
        </button>
      </div>
    </main>
  );
}

// =====================================
// SHOPPING BAG
// =====================================

function Bag({ cart, change }) {
  return (
    <main className="inner-page">
      <p className="eyebrow">SHOP4MART® / YOUR SELECTION</p>

      <h1>YOUR BAG</h1>

      {cart.length === 0 ? (
        <p>Your bag is waiting for its first pick.</p>
      ) : (
        <>
          {cart.map((item, index) => (
            <div className="bag-row" key={index}>
              <img src={item.image} alt={item.name} />

              <div>
                <b>{item.name}</b>

                <p>
                  Size {item.size || "—"} · {item.grade || "10A"}
                </p>

                <b>
                  ₹{item.price.toLocaleString("en-IN")}
                </b>
              </div>

              <button onClick={() => change(index, -1)}>
                <Minus />
              </button>

              <span>{item.qty}</span>

              <button onClick={() => change(index, 1)}>
                <Plus />
              </button>
            </div>
          ))}

          <button
            className="button button-light"
            onClick={() =>
              alert(
                "Checkout demo only. Connect a payment and order backend before launch."
              )
            }
          >
            CONTINUE TO CHECKOUT ↗
          </button>
        </>
      )}
    </main>
  );
}

// =====================================
// MAIN APP
// =====================================

export default function App() {
  const [cart, setCart] = useState([]);

  const count = useMemo(
    () => cart.reduce((total, item) => total + item.qty, 0),
    [cart]
  );

  const add = (product, options = {}) => {
    setCart((oldCart) => {
      const index = oldCart.findIndex(
        (item) =>
          item.id === product.id &&
          item.size === (options.size || "") &&
          item.grade === (options.grade || "10A")
      );

      if (index === -1) {
        return [
          ...oldCart,
          {
            ...product,
            ...options,
            qty: 1,
          },
        ];
      }

      return oldCart.map((item, i) =>
        i === index
          ? { ...item, qty: item.qty + 1 }
          : item
      );
    });
  };

  const change = (index, difference) => {
    setCart((oldCart) =>
      oldCart
        .map((item, i) =>
          i === index
            ? { ...item, qty: item.qty + difference }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  return (
    <>
      <Header count={count} />

      <AnimatePresence mode="wait">
        <Routes>
          <Route
            path="/admin"
            element={<Admin />}
          />

          <Route
            path="/"
            element={<Home add={add} />}
          />

          <Route
            path="/shop/:category"
            element={<Shop add={add} />}
          />

          <Route
            path="/product/:id"
            element={<Product add={add} />}
          />

          <Route
            path="/bag"
            element={<Bag cart={cart} change={change} />}
          />

          <Route
            path="*"
            element={<Home add={add} />}
          />
        </Routes>
      </AnimatePresence>

      <Footer />
    </>
  );
}