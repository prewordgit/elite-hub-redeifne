import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { ArrowDown, ArrowUp, Image as ImageIcon, Pencil, Plus, Trash2, X } from "lucide-react";
import { getHeroBanners, saveHeroBanners, type HeroBanner } from "../../data/heroBanners";

const compressImage = (file: File, maxWidth: number): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) { reject(new Error("Please select an image file.")); return; }
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxWidth / image.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext("2d");
      if (!context) { URL.revokeObjectURL(objectUrl); reject(new Error("Could not process this image.")); return; }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(objectUrl);
        if (!blob) { reject(new Error("Could not process this image.")); return; }
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read this image."));
        reader.readAsDataURL(blob);
      }, "image/jpeg", 0.62);
    };
    image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("Could not load this image.")); };
    image.src = objectUrl;
  });

const emptyBanner = (): Omit<HeroBanner, "id" | "order"> => ({
  title: "",
  subtitle: "",
  desktopImage: "",
  mobileImage: "",
  buttonText: "EXPLORE NOW",
  buttonLink: "/search?category=New",
  isActive: true,
});

export function HeroBannerManager() {
  const [banners, setBanners] = useState<HeroBanner[]>(getHeroBanners);
  const [form, setForm] = useState<Omit<HeroBanner, "id" | "order">>(emptyBanner());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const updateField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>, field: "desktopImage" | "mobileImage") => {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage("");
    try {
      const imageData = await compressImage(file, field === "desktopImage" ? 1400 : 800);
      updateField(field, imageData);
      setMessage((field === "desktopImage" ? "Desktop" : "Mobile") + " image uploaded. Save the banner to apply it.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    }
    event.target.value = "";
  };

  const resetForm = () => {
    setForm(emptyBanner());
    setEditingId(null);
  };

  const saveBanner = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.title.trim() || !form.desktopImage.trim() || !form.buttonLink.trim()) {
      setMessage("Please add a title, upload a desktop image and enter a button link.");
      return;
    }
    const nextBanners = editingId
      ? banners.map((banner) => banner.id === editingId ? { ...banner, ...form, title: form.title.trim(), order: banner.order } : banner)
      : [...banners, { ...form, id: `hero-${Date.now()}`, title: form.title.trim(), order: banners.length }];
    try {
      saveHeroBanners(nextBanners);
      setBanners(nextBanners);
      setMessage(editingId ? "Banner updated successfully." : "Banner added successfully.");
      resetForm();
    } catch {
      setMessage("Could not save this banner. Browser storage may be full. Try a smaller image or remove an old banner.");
    }
  };

  const editBanner = (banner: HeroBanner) => {
    const { id, order, ...values } = banner;
    setEditingId(id);
    setForm(values);
    setMessage("");
  };

  const deleteBanner = (id: string) => {
    if (!window.confirm("Delete this banner?")) return;
    const nextBanners = banners.filter((banner) => banner.id !== id).map((banner, index) => ({ ...banner, order: index }));
    try {
      saveHeroBanners(nextBanners);
      setBanners(nextBanners);
      if (editingId === id) resetForm();
      setMessage("Banner deleted.");
    } catch {
      setMessage("Could not update banner storage. Please try again.");
    }
  };

  const toggleActive = (id: string) => {
    const nextBanners = banners.map((banner) => banner.id === id ? { ...banner, isActive: !banner.isActive } : banner);
    try {
      saveHeroBanners(nextBanners);
      setBanners(nextBanners);
    } catch {
      setMessage("Could not update banner storage. Browser storage may be full.");
    }
  };

  const moveBanner = (id: string, direction: -1 | 1) => {
    const sorted = [...banners].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((banner) => banner.id === id);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= sorted.length) return;
    [sorted[index], sorted[nextIndex]] = [sorted[nextIndex], sorted[index]];
    const nextBanners = sorted.map((banner, order) => ({ ...banner, order }));
    try {
      saveHeroBanners(nextBanners);
      setBanners(nextBanners);
    } catch {
      setMessage("Could not update banner order. Browser storage may be full.");
    }
  };

  const inputClass = "w-full rounded-md border border-gray-200 bg-white px-3 py-3 text-sm text-gray-900 outline-none focus:border-brand-orange";
  const labelClass = "mb-2 block text-[10px] font-bold uppercase tracking-widest text-gray-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-gray-200 bg-white p-6">
        <div>
          <h2 className="text-xl font-bold uppercase tracking-wider text-brand-black">Homepage hero banners</h2>
          <p className="mt-1 text-sm text-gray-500">Create, edit, activate and reorder the slides shown above the homepage categories.</p>
        </div>
        <span className="text-xs font-semibold text-gray-500">{banners.filter((banner) => banner.isActive).length} active / {banners.length} total</span>
      </div>

      {message && <p role="status" className="border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">{message}</p>}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="space-y-4 xl:col-span-3">
          {banners.length === 0 && (
            <div className="border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">No banners yet. Add your first hero banner.</div>
          )}
          {[...banners].sort((a, b) => a.order - b.order).map((banner, index) => (
            <article key={banner.id} className="flex flex-col gap-4 border border-gray-200 bg-white p-4 sm:flex-row">
              <div className="h-32 w-full shrink-0 overflow-hidden bg-gray-100 sm:w-48">
                {banner.desktopImage ? <img src={banner.desktopImage} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-gray-400"><ImageIcon /></div>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{banner.title}</h3>
                  <span className={banner.isActive ? "rounded bg-green-50 px-2 py-1 text-[10px] font-bold uppercase text-green-700" : "rounded bg-gray-100 px-2 py-1 text-[10px] font-bold uppercase text-gray-500"}>{banner.isActive ? "Active" : "Inactive"}</span>
                </div>
                <p className="line-clamp-2 text-sm text-gray-500">{banner.subtitle}</p>
                <p className="mt-2 truncate text-xs text-gray-400">{banner.buttonText} · {banner.buttonLink}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => moveBanner(banner.id, -1)} disabled={index === 0} aria-label="Move banner up" className="rounded border border-gray-200 p-2 text-gray-600 disabled:opacity-30"><ArrowUp size={15} /></button>
                  <button type="button" onClick={() => moveBanner(banner.id, 1)} disabled={index === banners.length - 1} aria-label="Move banner down" className="rounded border border-gray-200 p-2 text-gray-600 disabled:opacity-30"><ArrowDown size={15} /></button>
                  <button type="button" onClick={() => toggleActive(banner.id)} className="rounded border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700">{banner.isActive ? "Deactivate" : "Activate"}</button>
                  <button type="button" onClick={() => editBanner(banner)} className="flex items-center gap-1 rounded border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700"><Pencil size={13} /> Edit</button>
                  <button type="button" onClick={() => deleteBanner(banner.id)} className="flex items-center gap-1 rounded border border-red-100 px-3 py-2 text-xs font-semibold text-red-600"><Trash2 size={13} /> Delete</button>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="h-fit border border-gray-200 bg-white p-6 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4">
            <h3 className="font-bold uppercase tracking-wider text-brand-black">{editingId ? "Edit banner" : "Add banner"}</h3>
            {editingId && <button type="button" onClick={resetForm} aria-label="Cancel edit" className="text-gray-400 hover:text-black"><X size={18} /></button>}
          </div>
          <form onSubmit={saveBanner} className="space-y-4">
            <div><label className={labelClass}>Title *</label><input className={inputClass} value={form.title} onChange={(e) => updateField("title", e.target.value)} required /></div>
            <div><label className={labelClass}>Subtitle</label><textarea className={inputClass} rows={3} value={form.subtitle} onChange={(e) => updateField("subtitle", e.target.value)} /></div>
            <div>
              <label className={labelClass}>Desktop banner image *</label>
              <p className="mb-2 text-xs font-medium text-gray-500">Recommended size: <strong className="text-gray-800">1600 × 1200 px</strong> (landscape, 4:3)</p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-gray-50 px-4 py-4 text-sm font-semibold text-gray-700 hover:border-brand-orange">
                <ImageIcon size={17} /> {form.desktopImage ? "Replace desktop image" : "Choose desktop image"}
                <input className="sr-only" type="file" accept="image/*" onChange={(event) => handleImageUpload(event, "desktopImage")} />
              </label>
              {form.desktopImage && <img src={form.desktopImage} alt="Desktop banner preview" className="mt-3 h-28 w-full rounded-md bg-gray-100 object-cover" />}
              <p className="mt-1 text-[11px] text-gray-400">Use a high-quality landscape image. The hero image area may crop slightly to fit.</p>
            </div>
            <div>
              <label className={labelClass}>Mobile banner image (optional)</label>
              <p className="mb-2 text-xs font-medium text-gray-500">Recommended size: <strong className="text-gray-800">900 × 1200 px</strong> (portrait, 3:4)</p>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 bg-gray-50 px-4 py-4 text-sm font-semibold text-gray-700 hover:border-brand-orange">
                <ImageIcon size={17} /> {form.mobileImage ? "Replace mobile image" : "Choose mobile image"}
                <input className="sr-only" type="file" accept="image/*" onChange={(event) => handleImageUpload(event, "mobileImage")} />
              </label>
              {form.mobileImage && <img src={form.mobileImage} alt="Mobile banner preview" className="mt-3 h-36 w-24 rounded-md bg-gray-100 object-cover" />}
              <p className="mt-1 text-[11px] text-gray-400">If omitted, the desktop image is used on mobile.</p>
            </div>
            <div><label className={labelClass}>Button text</label><input className={inputClass} value={form.buttonText} onChange={(e) => updateField("buttonText", e.target.value)} /></div>
            <div><label className={labelClass}>Button link *</label><input className={inputClass} value={form.buttonLink} onChange={(e) => updateField("buttonLink", e.target.value)} placeholder="/search?category=Hoodies" required /></div>
            <label className="flex items-center gap-3 text-sm font-medium text-gray-700"><input type="checkbox" checked={form.isActive} onChange={(e) => updateField("isActive", e.target.checked)} className="h-4 w-4 accent-brand-orange" /> Show this banner on homepage</label>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex flex-1 items-center justify-center gap-2 bg-brand-black px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-orange"><Plus size={15} /> {editingId ? "Save changes" : "Add banner"}</button>
              {editingId && <button type="button" onClick={resetForm} className="rounded border border-gray-200 px-4 py-3 text-xs font-bold uppercase text-gray-600">Cancel</button>}
            </div>
          </form>
        </section>
      </div>
      <p className="text-xs leading-relaxed text-gray-400">Uploaded images are resized and saved with banner settings in this browser's local storage. They are not shared across devices or browsers and are not protected by server-side admin permissions.</p>
    </div>
  );
}
