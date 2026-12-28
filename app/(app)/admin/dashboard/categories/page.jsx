"use client";

import { useState, useEffect } from "react";
import { db } from "../../../../lib/firebase";
import { ref, onValue, set, push, remove, update } from "firebase/database";
import { getCategoryRouteSlug, productMatchesCategorySlug } from "@/lib/catalogCategories";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [frames, setFrames] = useState([]);
  const [categoryFormName, setCategoryFormName] = useState("");
  const [categoryFormDesc, setCategoryFormDesc] = useState("");
  const [categoryEditingId, setCategoryEditingId] = useState(null);
  const [editingOriginalName, setEditingOriginalName] = useState("");

  useEffect(() => {
    const categoriesRef = ref(db, "categories");
    const unsubCats = onValue(categoriesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCategories(
          Object.entries(data).map(([key, val]) => ({
            docId: key,
            name: val?.name || "",
            description: val?.description || "",
          }))
        );
      } else {
        const defaultCats = ["Portrait", "Landscape", "Service", "Board Game", "Nikkah Nama Frame"];
        defaultCats.forEach(cat => push(ref(db, "categories"), { name: cat }));
      }
    });

    const framesRef = ref(db, "frames");
    const unsubFrames = onValue(framesRef, (snapshot) => {
      const data = snapshot.val();
      setFrames(data ? Object.entries(data).map(([key, val]) => ({ docId: key, ...val })) : []);
    });

    return () => {
      unsubCats();
      unsubFrames();
    };
  }, []);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const trimmedName = categoryFormName.trim();
    const trimmedDesc = categoryFormDesc.trim();
    if (!trimmedName) return;
    try {
      const payload = { name: trimmedName, ...(trimmedDesc ? { description: trimmedDesc } : {}) };
      if (categoryEditingId) {
        await set(ref(db, `categories/${categoryEditingId}`), payload);
        // Keep existing frames in sync if the category was renamed
        if (editingOriginalName && editingOriginalName !== trimmedName) {
          const updates = {};
          frames.forEach((f) => {
            if ((f.category || "").trim() === editingOriginalName) {
              updates[`frames/${f.docId}/category`] = trimmedName;
            }
          });
          if (Object.keys(updates).length > 0) {
            await update(ref(db), updates);
          }
        }
      } else {
        await set(push(ref(db, "categories")), payload);
      }
      resetCategoryForm();
    } catch (err) { console.error(err); alert("Error saving category"); }
  };

  const editCategory = (c) => {
    setCategoryFormName(c.name || "");
    setCategoryFormDesc(c.description || "");
    setCategoryEditingId(c.docId);
    setEditingOriginalName(c.name || "");
  };
  const resetCategoryForm = () => {
    setCategoryFormName("");
    setCategoryFormDesc("");
    setCategoryEditingId(null);
    setEditingOriginalName("");
  };

  const handleDeleteCategory = async (docId) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try { await remove(ref(db, `categories/${docId}`)); }
    catch (err) { console.error(err); alert("Failed to delete category"); }
  };

  return (
    <>
      <div className="content-header">
        <div>
          <h2>Product Categories</h2>
          <p className="content-header-sub">Organize your frames into browsable categories</p>
        </div>
      </div>

      <div className="grid">
        {/* ── CREATE / EDIT FORM ── */}
        <div className="card animate-in animate-in-1">
          <h3 style={{ marginBottom: "20px", fontFamily: "'DM Serif Display', serif", fontSize: "18px" }}>
            {categoryEditingId ? "✏️ Edit Category" : "➕ Create New Category"}
          </h3>
          <form onSubmit={handleSaveCategory}>
            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label>Category Name</label>
              <input
                required className="form-control"
                value={categoryFormName}
                onChange={(e) => setCategoryFormName(e.target.value)}
                placeholder="e.g. Nikkah Nama Frame"
              />
            </div>
            <div className="form-group" style={{ marginBottom: "16px" }}>
              <label>Collection Description (Optional)</label>
              <textarea
                className="form-control"
                rows={2}
                value={categoryFormDesc}
                onChange={(e) => setCategoryFormDesc(e.target.value)}
                placeholder="Shown on the Catalog section and dedicated collection page..."
                style={{ resize: "vertical" }}
              />
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button type="submit" className="btn-primary">
                {categoryEditingId ? "Update Category" : "Create Category"}
              </button>
              {categoryEditingId && (
                <button type="button" className="btn-secondary" onClick={resetCategoryForm}>Cancel</button>
              )}
            </div>
          </form>
        </div>

        {/* ── EXISTING CATEGORIES ── */}
        <div className="item-list animate-in animate-in-2">
          <h3 style={{ marginBottom: "12px", fontFamily: "'DM Serif Display', serif", fontSize: "18px" }}>
            Existing Categories ({categories.length})
          </h3>
          {categories.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--text2)" }}>
              <div style={{ fontSize: "36px", marginBottom: "12px", opacity: 0.3 }}>🏷️</div>
              <p style={{ fontSize: "13px" }}>No categories yet. Create your first one above.</p>
            </div>
          ) : (
            categories.map(c => {
              const slug = getCategoryRouteSlug(c.name);
              const count = frames.filter((f) => productMatchesCategorySlug(f, slug)).length;
              return (
                <div key={c.docId} className="list-item">
                  <div>
                    <div className="item-title">{c.name}</div>
                    <div className="item-sub">
                      {count} product{count !== 1 ? "s" : ""} •{" "}
                      <a
                        href={`/catalog/${encodeURIComponent(slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "var(--accent)", textDecoration: "none" }}
                      >
                        /catalog/{slug} ↗
                      </a>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="btn-secondary" onClick={() => editCategory(c)}>Edit</button>
                    <button className="btn-secondary" style={{ color: "#FF5A5A" }} onClick={() => handleDeleteCategory(c.docId)}>Delete</button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
