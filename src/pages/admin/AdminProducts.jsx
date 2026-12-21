import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "react-toastify";

import { getCategories } from "../../services/categoryService";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  updateAdminProduct,
  uploadImage,
} from "../../services/adminService";
import { formatPrice } from "../../utils/formatters";
import { useFetch } from "../../components/admin/useFetch";
import {
  Pagination,
} from "../../components/admin/ui";
import { errorMessage, inputClass } from "../../components/admin/helpers";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "0",
  category_id: "",
  rating: "0",
  sell_count: "0",
};

function ProductForm({ product, categories, onClose, onSaved }) {
  const [form, setForm] = useState(
    product
      ? {
          name: product.name,
          description: product.description,
          price: String(product.price),
          stock: String(product.stock),
          category_id: String(product.category_id),
          rating: String(product.rating),
          sell_count: String(product.sell_count),
        }
      : emptyForm,
  );
  const [images, setImages] = useState(
    product ? product.images.map((i) => i.url) : [],
  );
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const fileInput = useRef(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const ALLOWED = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  const MAX_MB = 5;

  // Seçilen dosyaları sırayla yükler, dönen URL'leri listeye ekler.
  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;

    setError("");
    setUploading(true);

    for (const file of files) {
      if (!ALLOWED.includes(file.type)) {
        toast.error(`${file.name}: only JPEG, PNG, GIF or WebP.`);
        continue;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        toast.error(`${file.name}: must be ${MAX_MB} MB or smaller.`);
        continue;
      }

      try {
        const response = await uploadImage(file);
        setImages((current) => [...current, response.data.url]);
      } catch (err) {
        toast.error(`${file.name}: ${errorMessage(err, "Upload failed.")}`);
      }
    }

    setUploading(false);
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!url) return;
    setImages((current) => [...current, url]);
    setUrlInput("");
  };

  const removeImage = (index) =>
    setImages((current) => current.filter((_, i) => i !== index));

  const moveImage = (index, direction) =>
    setImages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const copy = [...current];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();

    if (uploading) {
      setError("Please wait for the image upload to finish.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: Number(form.category_id),
      rating: Number(form.rating),
      sell_count: Number(form.sell_count),
      image_urls: images,
    };

    try {
      if (product) {
        await updateAdminProduct(product.id, payload);
      } else {
        await createAdminProduct(payload);
      }
      toast.success(product ? "Product updated." : "Product created.");
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const field = "flex flex-col gap-1 text-[13px] font-bold text-[#252B42]";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-[560px] rounded-[8px] bg-white p-5"
      >
        <h3 className="mb-4 text-[18px] font-bold text-[#252B42]">
          {product ? `Edit product #${product.id}` : "New product"}
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <label className={`${field} col-span-2`}>
            Name
            <input required className={inputClass} value={form.name} onChange={set("name")} maxLength={255} />
          </label>
          <label className={`${field} col-span-2`}>
            Description
            <textarea required className={`${inputClass} h-[80px] py-2`} value={form.description} onChange={set("description")} maxLength={1000} />
          </label>
          <label className={field}>
            Price
            <input required type="number" min="0.01" step="0.01" className={inputClass} value={form.price} onChange={set("price")} />
          </label>
          <label className={field}>
            Stock
            <input required type="number" min="0" step="1" className={inputClass} value={form.stock} onChange={set("stock")} />
          </label>
          <label className={field}>
            Category
            <select required className={inputClass} value={form.category_id} onChange={set("category_id")}>
              <option value="">Select...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.gender === "k" ? "Women" : "Men"})
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            Rating (0–5)
            <input required type="number" min="0" max="5" step="0.1" className={inputClass} value={form.rating} onChange={set("rating")} />
          </label>
          <label className={field}>
            Sell count
            <input required type="number" min="0" step="1" className={inputClass} value={form.sell_count} onChange={set("sell_count")} />
          </label>
          <div className={`${field} col-span-2`}>
            Images
            <p className="text-[12px] font-normal text-[#737373]">
              The first image is the main one. JPEG, PNG, GIF or WebP, max {MAX_MB} MB.
            </p>

            <div className="flex flex-wrap gap-2">
              {images.map((url, index) => (
                <div key={`${url}-${index}`} className="relative h-[84px] w-[84px] overflow-hidden rounded border border-[#E6E6E6]">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  {index === 0 && (
                    <span className="absolute left-0 top-0 rounded-br bg-[#23A6F0] px-1 text-[10px] text-white">Main</span>
                  )}
                  <button type="button" onClick={() => removeImage(index)} aria-label="Remove image" className="absolute right-0 top-0 bg-black/60 p-[2px] text-white">
                    <X size={12} />
                  </button>
                  <div className="absolute bottom-0 flex w-full justify-between bg-black/50 px-1 text-white">
                    <button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} aria-label="Move left" className="disabled:opacity-30">
                      <ArrowLeft size={12} />
                    </button>
                    <button type="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)} aria-label="Move right" className="disabled:opacity-30">
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={uploading}
                className="flex h-[84px] w-[84px] flex-col items-center justify-center gap-1 rounded border border-dashed border-[#23A6F0] text-[11px] text-[#23A6F0] disabled:opacity-60"
              >
                {uploading ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
                {uploading ? "Uploading" : "Upload"}
              </button>
            </div>

            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple hidden onChange={handleFiles} />

            <div className="flex gap-2">
              <input
                className={`${inputClass} flex-1 font-normal`}
                placeholder="...or paste an image URL"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addUrl();
                  }
                }}
              />
              <button type="button" onClick={addUrl} className="h-[38px] rounded-[5px] border border-[#E6E6E6] px-3 text-[13px]">
                Add
              </button>
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-3 rounded bg-red-50 px-3 py-2 text-[13px] text-red-600">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-[38px] rounded-[5px] border border-[#E6E6E6] px-4 text-[14px] font-bold">
            Cancel
          </button>
          <button disabled={saving || uploading} className="h-[38px] rounded-[5px] bg-[#23A6F0] px-5 text-[14px] font-bold text-white disabled:opacity-60">
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminProducts() {
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [stock, setStock] = useState("");
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null); // null | "new" | product
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const { data, loading, error, reload } = useFetch(
    () =>
      getAdminProducts({
        q: search || undefined,
        stock: stock || undefined,
        page,
        size: 15,
      }),
    [search, stock, page],
  );

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;

    try {
      await deleteAdminProduct(product.id);
      toast.success("Product deleted.");
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[20px] font-bold text-[#252B42]">Products</h2>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="h-[38px] rounded-[5px] bg-[#23A6F0] px-4 text-[14px] font-bold text-white"
        >
          + New product
        </button>
      </div>

      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(0);
          setSearch(q);
        }}
      >
        <input className={`${inputClass} w-[220px]`} placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inputClass} value={stock} onChange={(e) => { setPage(0); setStock(e.target.value); }}>
          <option value="">Any stock</option>
          <option value="low">Low stock (1–5)</option>
          <option value="out">Out of stock</option>
        </select>
        <button className="h-[38px] rounded-[5px] border border-[#23A6F0] px-4 text-[14px] font-bold text-[#23A6F0]">
          Search
        </button>
      </form>

      {error && <p className="mb-3 text-red-600">{error}</p>}

      <div className={`overflow-x-auto ${loading ? "opacity-60" : ""}`}>
        <table className="w-full min-w-[640px] text-left text-[14px]">
          <thead className="border-b border-[#E6E6E6] text-[12px] uppercase text-[#737373]">
            <tr>
              <th className="py-2">Product</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Sold</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data?.items.map((p) => (
              <tr key={p.id} className="border-b border-[#F0F0F0]">
                <td className="py-2">
                  <div className="flex items-center gap-3">
                    {p.images[0] && (
                      <img src={p.images[0].url} alt="" className="h-10 w-10 rounded object-cover" />
                    )}
                    <span>
                      <b>{p.name}</b>
                      <span className="block text-[12px] text-[#737373]">#{p.id}</span>
                    </span>
                  </div>
                </td>
                <td>{formatPrice(p.price)}</td>
                <td className={p.stock === 0 ? "font-bold text-red-600" : p.stock <= 5 ? "font-bold text-amber-600" : ""}>
                  {p.stock}
                </td>
                <td>{p.sell_count}</td>
                <td className="whitespace-nowrap text-right text-[13px] font-bold">
                  <button type="button" onClick={() => setEditing(p)} className="mr-3 text-[#23A6F0]">
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(p)} className="text-red-500">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.items.length === 0 && (
          <p className="py-6 text-center text-[#737373]">No products found.</p>
        )}
      </div>

      <Pagination page={page} totalPages={data?.totalPages || 0} onChange={setPage} />

      {editing && (
        <ProductForm
          product={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}
