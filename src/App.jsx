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
// FORMAT SUPABASE PRODUCT
// =====================================

function formatSupabaseProduct(product, variants = []) {
  const prices = variants.map((v) => Number(v.price));

  return {
    id: product.id,
    name: product.name,
    category: product.category || "",
    tag: product.is_trending ? "TRENDING" : "",
    price: prices.length ? Math.min(...prices) : 0,
    image:
      product.image_url ||
      "https://placehold.co/500x600/171717/ffffff?text=Shop4Mart",
    imageUrls:
      Array.isArray(product.image_urls) && product.image_urls.length
        ? product.image_urls
        : product.image_url
          ? [product.image_url]
          : ["https://placehold.co/500x600/171717/ffffff?text=Shop4Mart"],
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
      {/* MANGA HERO */}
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

      {/* SHOP BY BRAND MARQUEE */}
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
                  "ASICS",
                  "CONVERSE",
                  "CROCS",
                  "ONITSUKA TIGER",
                  "BIRKENSTOCK",
                  "SKECHERS",
                  "VANS",
                  "REEBOK",
                  "JORDAN",
                  "TIMBERLAND",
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
            Explore the available quality grades and product
            details before you choose. Clear information,
            no guesswork.
          </p>

          <a className="button" href="#shop">
            EXPLORE THE EDIT ↗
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
        console.error(error);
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
      // First check the existing static products.
      const staticProduct = products.find(
        (item) => String(item.id) === String(id)
      );

      if (staticProduct) {
        if (!cancelled) {
          setProduct({
            ...staticProduct,
            imageUrls: staticProduct.imageUrls?.length
              ? staticProduct.imageUrls
              : [staticProduct.image],
          });
          setSelectedImage(0);
          setLoading(false);
        }
        return;
      }

      // Otherwise load the product from Supabase.
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data: productData, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("is_active", true)
        .maybeSingle();

      if (error || !productData) {
        console.error("Product loading error:", error);
        if (!cancelled) setLoading(false);
        return;
      }

      const { data: variants, error: variantError } = await supabase
        .from("product_variants")
        .select("*")
        .eq("product_id", id);

      if (variantError) {
        console.error("Variant loading error:", variantError);
      }

      const formatted = formatSupabaseProduct(
        productData,
        variants || []
      );

      if (!cancelled) {
        setProduct(formatted);
        setSelectedImage(0);
        setGrade(formatted.grades[0] || "10A");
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

  return (
    <main className="product-detail">
      <style>{`
        .product-gallery { width: 100%; min-width: 0; }
        .product-gallery-main { position: relative; width: 100%; height: 520px; background: #171717; overflow: hidden; }
        .product-gallery-main > img { width: 100%; height: 100%; object-fit: contain; display: block; }
        .gallery-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border: 1px solid #555; border-radius: 50%; background: rgba(0,0,0,.75); color: white; display: grid; place-items: center; cursor: pointer; z-index: 2; }
        .gallery-prev { left: 15px; } .gallery-next { right: 15px; }
        .gallery-arrow:hover { background: white; color: black; }
        .product-gallery-thumbnails { display: flex; gap: 12px; margin-top: 14px; overflow-x: auto; }
        .product-gallery-thumbnails button { flex: 0 0 85px; height: 90px; padding: 3px; border: 1px solid #444; background: #171717; cursor: pointer; opacity: .6; }
        .product-gallery-thumbnails button.active { border: 2px solid white; opacity: 1; }
        .product-gallery-thumbnails img { width: 100%; height: 100%; object-fit: contain; }
        @media (max-width: 768px) { .product-gallery-main { height: 380px; } }
      `}</style>

      <div className="product-gallery">
        <div className="product-gallery-main">
          <img
            src={product.imageUrls?.[selectedImage] || product.image}
            alt={product.name}
          />

          {product.imageUrls?.length > 1 && (
            <>
              <button
                type="button"
                className="gallery-arrow gallery-prev"
                onClick={() =>
                  setSelectedImage((old) =>
                    old === 0 ? product.imageUrls.length - 1 : old - 1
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
                  setSelectedImage((old) =>
                    old === product.imageUrls.length - 1 ? 0 : old + 1
                  )
                }
                aria-label="Next image"
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>

        {product.imageUrls?.length > 1 && (
          <div className="product-gallery-thumbnails">
            {product.imageUrls.map((image, index) => (
              <button
                type="button"
                key={`${image}-${index}`}
                className={selectedImage === index ? "active" : ""}
                onClick={() => setSelectedImage(index)}
                aria-label={`Show image ${index + 1}`}
              >
                <img src={image} alt={`${product.name} ${index + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="eyebrow">SHOP4MART® / PRODUCT</p>

        <h1>{product.name}</h1>

        <h2>
          ₹{displayPrice.toLocaleString("en-IN")}
        </h2>

        <p>{product.description}</p>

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

        <button
          className="button button-light"
          onClick={() => {
            if (!size) {
              alert("Please select a size.");
              return;
            }

            if (
              product.variants?.length &&
              !selectedVariant
            ) {
              alert("This size and quality combination is unavailable.");
              return;
            }

            add(
              {
                ...product,
                price: displayPrice,
              },
              { size, grade, variant_id: selectedVariant?.id || null }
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
  const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0);

  return (
    <main className="inner-page">
      <p className="eyebrow">SHOP4MART® / YOUR SELECTION</p>
      <h1>YOUR BAG</h1>

      {cart.length === 0 ? (
        <p>Your bag is waiting for its first pick.</p>
      ) : (
        <>
          {cart.map((item, index) => (
            <div className="bag-row" key={`${item.id}-${item.size}-${item.grade}-${index}`}>
              <img src={item.image} alt={item.name} />
              <div>
                <b>{item.name}</b>
                <p>Size {item.size || "—"} · {item.grade || "10A"}</p>
                <b>₹{Number(item.price || 0).toLocaleString("en-IN")}</b>
              </div>
              <button onClick={() => change(index, -1)} aria-label="Decrease quantity"><Minus /></button>
              <span>{item.qty}</span>
              <button onClick={() => change(index, 1)} aria-label="Increase quantity"><Plus /></button>
            </div>
          ))}

          <div style={{ marginTop: 28, display: "flex", justifyContent: "space-between", maxWidth: 520 }}>
            <strong>ESTIMATED TOTAL</strong>
            <strong>₹{total.toLocaleString("en-IN")}</strong>
          </div>
          <Link className="button button-light" style={{ display: "inline-flex", marginTop: 24, textDecoration: "none" }} to="/checkout">
            CONTINUE TO CHECKOUT ↗
          </Link>
        </>
      )}
    </main>
  );
}

// =====================================
// CHECKOUT — UPI QR OR WHATSAPP
// =====================================

function Checkout({ cart, clearCart }) {
  const [method, setMethod] = useState("qr");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customer_name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", payment_reference: "",
  });

  const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const update = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));

  const orderMessage = () => {
    const lines = cart.map((item, index) =>
      `${index + 1}. ${item.name}\n   Size: ${item.size || "—"} | Quality: ${item.grade || "10A"}\n   Qty: ${item.qty} | Approx. price: ₹${(Number(item.price || 0) * item.qty).toLocaleString("en-IN")}`
    );
    return [
      "*SHOP4MART — NEW ORDER*", "", ...lines, "", `*Estimated total: ₹${total.toLocaleString("en-IN")}*`, "",
      `Name: ${form.customer_name}`, `Phone: ${form.phone}`, `Email: ${form.email || "Not provided"}`,
      `Address: ${form.address}, ${form.city}, ${form.state} - ${form.pincode}`,
      method === "qr" ? `UPI reference/UTR: ${form.payment_reference}` : "Payment: To be discussed / not paid yet",
    ].join("\n");
  };

  const validate = () => {
    if (!cart.length) return "Your bag is empty.";
    if (!form.customer_name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim()) return "Please complete all required delivery details.";
    if (!/^\d{6}$/.test(form.pincode.trim())) return "Please enter a valid 6-digit PIN code.";
    if (!/^[0-9+()\-\s]{8,15}$/.test(form.phone.trim())) return "Please enter a valid phone number.";
    return "";
  };

  const orderOnWhatsApp = () => {
    const error = validate();
    if (error) { alert(error); return; }
    const url = `https://wa.me/919995257648?text=${encodeURIComponent(orderMessage())}`;
    window.location.href = url;
  };

  const submitQrOrder = async (event) => {
    event.preventDefault();
    const error = validate();
    if (error) { alert(error); return; }
    if (!form.payment_reference.trim() || form.payment_reference.trim().length < 6) {
      alert("Please enter the UPI transaction reference / UTR (at least 6 characters).");
      return;
    }
    if (!supabase) { alert("Supabase is not configured. Please contact the store."); return; }
    const missingVariant = cart.some((item) => !item.variant_id);
    if (missingVariant) {
      alert("One or more bag items are missing their selected product variant. Remove those items and add them again after selecting size and quality.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: orderId, error: rpcError } = await supabase.rpc("create_shop_order", {
        p_customer_name: form.customer_name.trim(),
        p_phone: form.phone.trim(),
        p_email: form.email.trim() || null,
        p_address: form.address.trim(),
        p_city: form.city.trim(),
        p_state: form.state.trim(),
        p_pincode: form.pincode.trim(),
        p_payment_reference: form.payment_reference.trim(),
        p_items: cart.map((item) => ({ variant_id: item.variant_id, quantity: item.qty })),
      });
      if (rpcError) throw rpcError;

      const message = `${orderMessage()}\n\nSupabase order ID: ${orderId}\nPayment status: PENDING VERIFICATION`;
      clearCart();
      window.location.href = `https://wa.me/919995257648?text=${encodeURIComponent(message)}`;
    } catch (err) {
      console.error("Order creation failed:", err);
      alert(err?.message || "Could not submit the order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart.length) {
    return <main className="inner-page"><p className="eyebrow">SHOP4MART® / CHECKOUT</p><h1>YOUR BAG IS EMPTY</h1><Link to="/shop/all" className="button">EXPLORE THE COLLECTION ↗</Link></main>;
  }

  const inputStyle = { width: "100%", padding: "14px 15px", background: "#171717", color: "#fff", border: "1px solid #444", marginTop: 7, boxSizing: "border-box" };
  const labelStyle = { display: "block", marginBottom: 16, fontSize: 12, letterSpacing: 1 };

  return (
    <main className="inner-page" style={{ maxWidth: 1050, margin: "0 auto" }}>
      <p className="eyebrow">SHOP4MART® / SECURE YOUR PAIR</p>
      <h1>CHECKOUT</h1>
      <p style={{ color: "#aaa" }}>Choose how you want to place your order.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 14, margin: "28px 0" }}>
        <button type="button" onClick={() => setMethod("qr")} style={{ textAlign: "left", padding: 22, background: method === "qr" ? "#f2f2f2" : "#171717", color: method === "qr" ? "#111" : "#fff", border: "1px solid #777", cursor: "pointer" }}>
          <span style={{ fontSize: 11, letterSpacing: 2 }}>OPTION 01</span><h2 style={{ margin: "12px 0 6px" }}>PAY USING UPI QR ↗</h2><p style={{ margin: 0 }}>Pay now and submit your UTR.</p>
        </button>
        <button type="button" onClick={() => setMethod("whatsapp")} style={{ textAlign: "left", padding: 22, background: method === "whatsapp" ? "#f2f2f2" : "#171717", color: method === "whatsapp" ? "#111" : "#fff", border: "1px solid #777", cursor: "pointer" }}>
          <span style={{ fontSize: 11, letterSpacing: 2 }}>OPTION 02</span><h2 style={{ margin: "12px 0 6px" }}>ORDER THROUGH WHATSAPP ↗</h2><p style={{ margin: 0 }}>Place your order without paying online first.</p>
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 35 }}>
        <section>
          <h2>DELIVERY DETAILS</h2>
          <form onSubmit={method === "qr" ? submitQrOrder : (e) => { e.preventDefault(); orderOnWhatsApp(); }}>
            <label style={labelStyle}>FULL NAME *<input style={inputStyle} name="customer_name" value={form.customer_name} onChange={update} required /></label>
            <label style={labelStyle}>PHONE NUMBER *<input style={inputStyle} name="phone" type="tel" value={form.phone} onChange={update} required /></label>
            <label style={labelStyle}>EMAIL (OPTIONAL)<input style={inputStyle} name="email" type="email" value={form.email} onChange={update} /></label>
            <label style={labelStyle}>FULL ADDRESS *<textarea style={{ ...inputStyle, minHeight: 85 }} name="address" value={form.address} onChange={update} required /></label>
            <label style={labelStyle}>CITY *<input style={inputStyle} name="city" value={form.city} onChange={update} required /></label>
            <label style={labelStyle}>STATE *<input style={inputStyle} name="state" value={form.state} onChange={update} required /></label>
            <label style={labelStyle}>PIN CODE *<input style={inputStyle} name="pincode" inputMode="numeric" maxLength={6} value={form.pincode} onChange={update} required /></label>

            {method === "qr" ? (
              <>
                <h2 style={{ marginTop: 28 }}>PAY WITH UPI</h2>
                <p>Scan this QR code and pay the total shown. Then enter your UPI transaction reference below.</p>
                <img src="/upi-qr.png" alt="Shop4Mart UPI payment QR code" style={{ display: "block", width: "min(100%,300px)", background: "#fff", padding: 12, margin: "18px 0", objectFit: "contain" }} />
                <p style={{ fontSize: 20, fontWeight: 700 }}>AMOUNT: ₹{total.toLocaleString("en-IN")}</p>
                <label style={labelStyle}>UPI TRANSACTION REFERENCE / UTR *<input style={inputStyle} name="payment_reference" value={form.payment_reference} onChange={update} required minLength={6} placeholder="Enter your UTR" /></label>
                <p style={{ color: "#aaa", fontSize: 12 }}>Your order will remain pending until Shop4Mart manually verifies the payment.</p>
                <button className="button button-light" type="submit" disabled={submitting}>{submitting ? "SUBMITTING..." : "SUBMIT PAID ORDER ↗"}</button>
              </>
            ) : (
              <>
                <p style={{ color: "#aaa", marginTop: 20 }}>No advance payment is required for this option. We'll confirm availability and payment details with you on WhatsApp.</p>
                <button className="button button-light" type="submit">SEND ORDER ON WHATSAPP ↗</button>
              </>
            )}
          </form>
        </section>

        <aside style={{ border: "1px solid #444", padding: 22, alignSelf: "start" }}>
          <p className="eyebrow">ORDER SUMMARY</p>
          {cart.map((item, i) => <div key={`${item.id}-${i}`} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: "1px solid #333" }}><span>{item.name}<br /><small style={{ color: "#aaa" }}>Size {item.size || "—"} · {item.grade || "10A"} · Qty {item.qty}</small></span><b>₹{(Number(item.price || 0) * item.qty).toLocaleString("en-IN")}</b></div>)}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 20, fontSize: 19 }}><b>TOTAL</b><b>₹{total.toLocaleString("en-IN")}</b></div>
          <p style={{ color: "#999", fontSize: 12 }}>Final order total is validated against the product variant prices stored in our database for UPI orders.</p>
        </aside>
      </div>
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
            path="/checkout"
            element={<Checkout cart={cart} clearCart={() => setCart([])} />}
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