import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

const emptyForm = {
  name: "",
  category: "",
  description: "",
  badge: "",
  variants: [{ quality_grade: "10A", size: "", price: "", stock: "1" }],
};

export default function Admin() {
  const [session, setSession] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Each image is either an existing URL or a newly selected File.
  const [imageItems, setImageItems] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setSession(session)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) loadProducts();
  }, [session]);

  async function loadProducts() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setProducts(data || []);
    setLoading(false);
  }

  async function login(event) {
    event.preventDefault();
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) setError(error.message);
  }

  function updateField(field, value) {
    setForm((old) => ({ ...old, [field]: value }));
  }

  function updateVariant(index, field, value) {
    setForm((old) => ({
      ...old,
      variants: old.variants.map((variant, i) =>
        i === index ? { ...variant, [field]: value } : variant
      ),
    }));
  }

  function addVariant() {
    setForm((old) => ({
      ...old,
      variants: [
        ...old.variants,
        { quality_grade: "10A", size: "", price: "", stock: "1" },
      ],
    }));
  }

  function removeVariant(index) {
    setForm((old) => ({
      ...old,
      variants: old.variants.filter((_, i) => i !== index),
    }));
  }

  function resetForm() {
    setImageItems((old) => {
      old.forEach((item) => {
        if (item.file && item.preview) {
          URL.revokeObjectURL(item.preview);
        }
      });
      return [];
    });

    setForm(emptyForm);
    setEditingId(null);
  }

  function addImages(files) {
    const selectedFiles = Array.from(files || []);

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length !== selectedFiles.length) {
      setError("Please select image files only.");
    }

    setImageItems((old) => [
      ...old,
      ...validFiles.map((file) => ({
        file,
        url: "",
        preview: URL.createObjectURL(file),
      })),
    ]);
  }

  function removeImage(index) {
    setImageItems((old) => {
      const item = old[index];

      if (item?.file && item.preview) {
        URL.revokeObjectURL(item.preview);
      }

      return old.filter((_, i) => i !== index);
    });
  }

  async function editProduct(product) {
    setError("");
    setMessage("");

    const { data: variants, error } = await supabase
      .from("product_variants")
      .select("*")
      .eq("product_id", product.id);

    if (error) {
      setError(error.message);
      return;
    }

    const existingImages =
      Array.isArray(product.image_urls) && product.image_urls.length
        ? product.image_urls
        : product.image_url
        ? [product.image_url]
        : [];

    setForm({
      name: product.name || "",
      category: product.category || "",
      description: product.description || "",
      badge: product.badge || "",
      variants: variants?.length
        ? variants.map((v) => ({
            quality_grade: v.quality_grade || "",
            size: v.size || "",
            price: String(v.price ?? ""),
            stock: String(v.stock ?? "1"),
          }))
        : [{ quality_grade: "10A", size: "", price: "", stock: "1" }],
    });

    setImageItems(
      existingImages.map((url) => ({
        file: null,
        url,
        preview: url,
      }))
    );

    setEditingId(product.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveProduct(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const validVariants = form.variants
      .filter((v) => v.size.trim() && v.price !== "")
      .map((v) => ({
        quality_grade: v.quality_grade.trim(),
        size: v.size.trim(),
        price: Number(v.price),
        stock: Number(v.stock || 0),
      }));

    if (!validVariants.length) {
      setError("Add at least one variant with a size and price.");
      setSaving(false);
      return;
    }

    if (
      validVariants.some(
        (v) =>
          !Number.isFinite(v.price) ||
          v.price < 0 ||
          !Number.isFinite(v.stock) ||
          v.stock < 0
      )
    ) {
      setError("Please enter valid prices and stock quantities.");
      setSaving(false);
      return;
    }

    try {
      // UPLOAD NEW IMAGES AND KEEP EXISTING IMAGES

      const uploadedImageUrls = [];

      for (const item of imageItems) {
        if (item.file) {
          const safeName = item.file.name.replace(
            /[^a-zA-Z0-9.-]/g,
            "-"
          );

          const filePath = `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2)}-${safeName}`;

          const { error: uploadError } = await supabase.storage
            .from("product-images")
            .upload(filePath, item.file, {
              contentType: item.file.type,
            });

          if (uploadError) throw uploadError;

          const { data } = supabase.storage
            .from("product-images")
            .getPublicUrl(filePath);

          uploadedImageUrls.push(data.publicUrl);
        } else if (item.url) {
          uploadedImageUrls.push(item.url);
        }
      }

      const mainImage = uploadedImageUrls[0] || "";

      const slug =
        form.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") +
        "-" +
        Date.now().toString().slice(-5);

      const productData = {
        name: form.name.trim(),
        slug,
        category: form.category.trim(),
        description: form.description.trim(),
        image_url: mainImage,
        image_urls: uploadedImageUrls,
        badge: form.badge.trim(),
      };

      let productId = editingId;

      if (editingId) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingId);

        if (error) throw error;

        const { error: deleteError } = await supabase
          .from("product_variants")
          .delete()
          .eq("product_id", editingId);

        if (deleteError) throw deleteError;
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert({
            ...productData,
            is_active: true,
            is_trending: false,
          })
          .select()
          .single();

        if (error) throw error;

        productId = data.id;
      }

      const rows = validVariants.map((v) => ({
        ...v,
        product_id: productId,
      }));

      const { error: variantError } = await supabase
        .from("product_variants")
        .insert(rows);

      if (variantError) throw variantError;

      setMessage(editingId ? "Product updated!" : "Product added!");

      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }

    setSaving(false);
  }

  async function toggleProduct(product, field) {
    setError("");

    const { error } = await supabase
      .from("products")
      .update({ [field]: !product[field] })
      .eq("id", product.id);

    if (error) {
      setError(error.message);
      return;
    }

    setProducts((old) =>
      old.map((p) =>
        p.id === product.id ? { ...p, [field]: !p[field] } : p
      )
    );
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Delete "${product.name}" permanently?`
    );

    if (!confirmed) return;

    setError("");

    const { error: variantError } = await supabase
      .from("product_variants")
      .delete()
      .eq("product_id", product.id);

    if (variantError) {
      setError(variantError.message);
      return;
    }

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setError(error.message);
      return;
    }

    setProducts((old) => old.filter((p) => p.id !== product.id));
    setMessage("Product deleted.");
  }

  async function logout() {
    await supabase.auth.signOut();
    setProducts([]);
    resetForm();
  }

  if (!supabase) {
    return <div style={styles.page}>Supabase is not configured.</div>;
  }

  if (!session) {
    return (
      <main style={styles.page}>
        <form onSubmit={login} style={styles.login}>
          <h1>SHOP4MART®</h1>
          <p>OWNER DASHBOARD</p>

          <input
            style={styles.input}
            type="email"
            placeholder="Admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p style={styles.error}>{error}</p>}

          <button style={styles.primaryButton}>LOG IN →</button>
        </form>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <p style={styles.label}>SHOP4MART® / CONTROL PANEL</p>
          <h1>OWNER DASHBOARD</h1>
          <p>Manage your entire product catalogue.</p>
        </div>

        <button style={styles.logout} onClick={logout}>
          LOG OUT
        </button>
      </header>

      {error && <p style={styles.error}>{error}</p>}
      {message && <p style={styles.success}>{message}</p>}

      {/* ADD / EDIT PRODUCT */}

      <section style={styles.section}>
        <h2>{editingId ? "EDIT PRODUCT" : "ADD NEW PRODUCT"}</h2>

        <form onSubmit={saveProduct} style={styles.form}>
          <label>PRODUCT NAME</label>

          <input
            style={styles.input}
            placeholder="Example: Nike Air Max"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
          />

          <label>CATEGORY</label>

          <input
            style={styles.input}
            placeholder="Example: Sneakers, Boots, Men, Women"
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
            required
          />

          <label>DESCRIPTION</label>

          <textarea
            style={styles.input}
            placeholder="Product description"
            rows="4"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
          />

          {/* MULTIPLE IMAGE UPLOAD */}

          <label>PRODUCT IMAGES</label>

          <p style={styles.hint}>
            Select multiple images. You can also add more images later.
            The first image will be the main product image.
          </p>

          <input
            style={styles.input}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              addImages(e.target.files);
              e.target.value = "";
            }}
          />

          {imageItems.length > 0 && (
            <div style={styles.imageGrid}>
              {imageItems.map((item, index) => (
                <div key={`${item.url}-${index}`} style={styles.imageItem}>
                  <img
                    src={item.preview}
                    alt={`Product image ${index + 1}`}
                    style={styles.preview}
                  />

                  {index === 0 && (
                    <span style={styles.mainBadge}>MAIN IMAGE</span>
                  )}

                  <button
                    type="button"
                    style={styles.removeButton}
                    onClick={() => removeImage(index)}
                  >
                    REMOVE
                  </button>
                </div>
              ))}
            </div>
          )}

          <label>BADGE (OPTIONAL)</label>

          <input
            style={styles.input}
            placeholder="Example: NEW DROP"
            value={form.badge}
            onChange={(e) => updateField("badge", e.target.value)}
          />

          {/* VARIANTS */}

          <div style={styles.variantHeader}>
            <h3>PRODUCT VARIANTS</h3>

            <button
              type="button"
              style={styles.addButton}
              onClick={addVariant}
            >
              + ADD VARIANT
            </button>
          </div>

          {form.variants.map((variant, index) => (
            <div key={index} style={styles.variantRow}>
              <input
                style={styles.input}
                placeholder="Quality (10A)"
                value={variant.quality_grade}
                onChange={(e) =>
                  updateVariant(index, "quality_grade", e.target.value)
                }
                required
              />

              <input
                style={styles.input}
                placeholder="Size (UK 8)"
                value={variant.size}
                onChange={(e) =>
                  updateVariant(index, "size", e.target.value)
                }
                required
              />

              <input
                style={styles.input}
                type="number"
                min="0"
                placeholder="Price ₹"
                value={variant.price}
                onChange={(e) =>
                  updateVariant(index, "price", e.target.value)
                }
                required
              />

              <input
                style={styles.input}
                type="number"
                min="0"
                placeholder="Stock"
                value={variant.stock}
                onChange={(e) =>
                  updateVariant(index, "stock", e.target.value)
                }
              />

              {form.variants.length > 1 && (
                <button
                  type="button"
                  style={styles.removeButton}
                  onClick={() => removeVariant(index)}
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          <div style={styles.formActions}>
            <button disabled={saving} style={styles.primaryButton}>
              {saving
                ? "SAVING..."
                : editingId
                ? "SAVE CHANGES"
                : "ADD PRODUCT"}
            </button>

            {editingId && (
              <button
                type="button"
                style={styles.logout}
                onClick={resetForm}
              >
                CANCEL
              </button>
            )}
          </div>
        </form>
      </section>

      {/* PRODUCT CATALOGUE */}

      <section style={styles.section}>
        <h2>PRODUCT CATALOGUE</h2>
        <p>Manage visibility, trending status and product details.</p>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div style={styles.grid}>
            {products.map((product) => (
              <article key={product.id} style={styles.card}>
                <img
                  src={
                    product.image_url ||
                    "https://placehold.co/500x400/171717/ffffff?text=No+Image"
                  }
                  alt={product.name}
                  style={styles.image}
                />

                <div style={styles.cardInfo}>
                  <h3>{product.name}</h3>
                  <p>{product.category || "Uncategorised"}</p>

                  <p style={styles.hint}>
                    {Array.isArray(product.image_urls)
                      ? product.image_urls.length
                      : product.image_url
                      ? 1
                      : 0}{" "}
                    image(s)
                  </p>

                  <button
                    style={styles.actionButton}
                    onClick={() => editProduct(product)}
                  >
                    EDIT PRODUCT
                  </button>

                  <button
                    style={styles.actionButton}
                    onClick={() => toggleProduct(product, "is_trending")}
                    disabled={!product.is_active}
                  >
                    {product.is_trending ? "TRENDING ON ✓" : "TRENDING OFF"}
                  </button>

                  <button
                    style={styles.actionButton}
                    onClick={() => toggleProduct(product, "is_active")}
                  >
                    {product.is_active ? "HIDE FROM SHOP" : "SHOW IN SHOP"}
                  </button>

                  <button
                    style={styles.deleteButton}
                    onClick={() => deleteProduct(product)}
                  >
                    DELETE PRODUCT
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#090909",
    color: "#fff",
    padding: "50px 6%",
    fontFamily: "Arial, sans-serif",
  },

  login: {
    maxWidth: 400,
    margin: "100px auto",
    display: "flex",
    flexDirection: "column",
    gap: 18,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 20,
    borderBottom: "1px solid #333",
    paddingBottom: 30,
  },

  label: {
    fontSize: 11,
    letterSpacing: 3,
    color: "#999",
  },

  section: {
    marginTop: 45,
    paddingBottom: 35,
    borderBottom: "1px solid #333",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    maxWidth: 850,
    marginTop: 25,
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: 14,
    background: "#171717",
    color: "#fff",
    border: "1px solid #444",
    outline: "none",
    fontSize: 14,
  },

  hint: {
    color: "#999",
    fontSize: 12,
    lineHeight: 1.6,
  },

  imageGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
    gap: 15,
    marginTop: 12,
  },

  imageItem: {
    background: "#171717",
    padding: 8,
    border: "1px solid #333",
  },

  preview: {
    width: "100%",
    height: 130,
    objectFit: "cover",
    display: "block",
  },

  mainBadge: {
    display: "block",
    fontSize: 10,
    letterSpacing: 1,
    padding: "8px 0",
    color: "#ccc",
  },

  variantHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 20,
  },

  variantRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
    gap: 10,
    alignItems: "center",
    padding: 12,
    background: "#151515",
    border: "1px solid #333",
  },

  formActions: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    marginTop: 15,
  },

  primaryButton: {
    padding: 15,
    background: "#fff",
    color: "#000",
    border: "none",
    cursor: "pointer",
    fontWeight: 800,
    letterSpacing: 1,
  },

  addButton: {
    padding: 10,
    background: "#252525",
    color: "#fff",
    border: "1px solid #555",
    cursor: "pointer",
  },

  removeButton: {
    width: "100%",
    padding: 9,
    background: "#411818",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    marginTop: 8,
    fontSize: 11,
  },

  logout: {
    padding: "12px 22px",
    background: "transparent",
    color: "white",
    border: "1px solid #777",
    cursor: "pointer",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
    gap: 22,
    marginTop: 30,
  },

  card: {
    background: "#171717",
    border: "1px solid #333",
  },

  image: {
    width: "100%",
    height: 210,
    objectFit: "cover",
    background: "#222",
  },

  cardInfo: {
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },

  actionButton: {
    padding: 12,
    background: "#252525",
    color: "#fff",
    border: "1px solid #555",
    cursor: "pointer",
    fontWeight: 700,
  },

  deleteButton: {
    padding: 12,
    background: "#421919",
    color: "#fff",
    border: "1px solid #733",
    cursor: "pointer",
    fontWeight: 700,
  },

  error: {
    color: "#ff7777",
    marginTop: 20,
  },

  success: {
    color: "#8de6a0",
    marginTop: 20,
  },
};