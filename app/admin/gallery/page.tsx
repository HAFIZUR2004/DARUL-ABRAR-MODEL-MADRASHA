"use client";

import React, {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { AnimatePresence, motion } from "framer-motion";

import {
  Film,
  Image as ImageIcon,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

interface GalleryItem {
  _id: string;
  title: string;
  url: string;
  category: string;
  mediaType: "image" | "video";
  thumbnail?: string;
  createdAt?: string;
}

interface ApiResponse<T = unknown> {
  success?: boolean;
  data?: T;
  url?: string;
  secure_url?: string;
  thumbnail?: string;
  mediaType?: "image" | "video";
  error?: string;
  message?: string;
}

type FilterValue = "all" | "image" | "video";

/* =========================================================
   CONSTANTS
========================================================= */

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23f1f5f9'/%3E%3Cpath d='M250 390l100-120 80 90 70-80 150 160H250z' fill='%23cbd5e1'/%3E%3Ccircle cx='330' cy='210' r='42' fill='%23cbd5e1'/%3E%3Ctext x='400' y='500' text-anchor='middle' fill='%2394a3b8' font-family='Arial' font-size='28'%3EImage unavailable%3C/text%3E%3C/svg%3E";

const FILTER_OPTIONS = [
  { value: "all", label: "All", icon: ImageIcon },
  { value: "image", label: "Images", icon: ImageIcon },
  { value: "video", label: "Videos", icon: Film },
] as const;

const isVideo = (item: GalleryItem) => item.mediaType === "video";

/* =========================================================
   SUB-COMPONENTS
========================================================= */

function StatCard({
  label,
  value,
  icon: Icon,
  colorClass,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  colorClass: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider font-bold text-slate-400">
            {label}
          </p>
          <p className="text-3xl font-black text-slate-900 mt-1">{value}</p>
        </div>
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center ${colorClass}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function MediaTypeBadge({
  type,
  variant = "dark",
}: {
  type: "image" | "video";
  variant?: "dark" | "light";
}) {
  const Icon = type === "video" ? Video : ImageIcon;

  const styles =
    variant === "dark"
      ? "bg-black/65 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1.5"
      : "bg-slate-100 text-slate-600 text-xs font-bold uppercase px-3 py-1.5";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg ${styles}`}>
      <Icon className={variant === "dark" ? "w-3 h-3" : "w-3.5 h-3.5"} />
      {type}
    </span>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function GalleryDashboard() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterValue>("all");

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [fileType, setFileType] = useState<"image" | "video">("image");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  /* =========================================================
     FETCH
  ========================================================= */

  const fetchItems = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);

      const res = await fetch("/api/gallery", { cache: "no-store" });

      if (!res.ok) throw new Error("Failed to fetch gallery");

      const data: ApiResponse<GalleryItem[]> = await res.json();
      setItems(data.success && Array.isArray(data.data) ? data.data : []);
    } catch (error) {
      console.error("Gallery fetch error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();

    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, [fetchItems]);

  /* =========================================================
     FILTERED ITEMS
  ========================================================= */

  const filteredItems = items.filter((item) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesFilter = filter === "all" || item.mediaType === filter;

    return matchesSearch && matchesFilter;
  });

  const totalImages = items.filter((i) => i.mediaType === "image").length;
  const totalVideos = items.filter((i) => i.mediaType === "video").length;

  /* =========================================================
     FILE SELECT
  ========================================================= */

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

    const type = selectedFile.type.startsWith("video/") ? "video" : "image";
    const objectUrl = URL.createObjectURL(selectedFile);

    objectUrlRef.current = objectUrl;

    setFile(selectedFile);
    setFileType(type);
    setPreview(objectUrl);
  };

  /* =========================================================
     FORM RESET / MODAL CLOSE
  ========================================================= */

  const resetForm = () => {
    setTitle("");
    setCategory("");
    setFile(null);
    setPreview("");
    setFileType("image");

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const closeUploadModal = () => {
    if (uploading) return;
    setShowModal(false);
    resetForm();
  };

  /* =========================================================
     UPLOAD
  ========================================================= */

  const handleUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file || !title.trim() || !category.trim()) return;

    try {
      setUploading(true);

      // 1. Upload to Cloudinary
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const uploadData: ApiResponse = await uploadRes.json();

      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(uploadData.error || "Cloudinary upload failed");
      }

      const uploadedUrl = uploadData.url || uploadData.secure_url;
      if (!uploadedUrl) throw new Error("Uploaded file URL was not returned");

      // 2. Save to MongoDB
      const saveRes = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          category: category.trim(),
          url: uploadedUrl,
          thumbnail: uploadData.thumbnail || "",
          mediaType: uploadData.mediaType || fileType,
        }),
      });

      const saveData: ApiResponse<GalleryItem> = await saveRes.json();

      if (!saveRes.ok || !saveData.success || !saveData.data) {
        throw new Error(saveData.error || "Failed to save gallery item");
      }

      // 3. Update UI
      setItems((prev) => [saveData.data!, ...prev]);
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error("Upload error:", error);
      alert(
        error instanceof Error ? error.message : "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  /* =========================================================
     DELETE
  ========================================================= */

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this media?")) return;

    try {
      setDeleteId(id);

      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
      const data: ApiResponse = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Delete failed");
      }

      setItems((prev) => prev.filter((item) => item._id !== id));
      if (previewItem?._id === id) setPreviewItem(null);
    } catch (error) {
      console.error("Delete error:", error);
      alert(error instanceof Error ? error.message : "Delete failed. Please try again.");
    } finally {
      setDeleteId(null);
    }
  };

  /* =========================================================
     LOADING STATE
  ========================================================= */

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Loader2 className="w-7 h-7 text-primary animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Loading gallery...</p>
        </div>
      </div>
    );
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* HEADER */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                  Gallery
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  Manage your images and videos
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              Upload Media
            </button>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <main className="max-w-7xl mx-auto px-5 md:px-8 py-7">
        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <StatCard
            label="Total Media"
            value={items.length}
            icon={ImageIcon}
            colorClass="bg-primary/10 text-primary"
          />
          <StatCard
            label="Images"
            value={totalImages}
            icon={ImageIcon}
            colorClass="bg-blue-50 text-blue-600"
          />
          <StatCard
            label="Videos"
            value={totalVideos}
            icon={Video}
            colorClass="bg-purple-50 text-purple-600"
          />
        </div>

        {/* SEARCH / FILTER */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-7">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or category..."
                className="w-full h-12 pl-11 pr-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div className="flex gap-2">
              {FILTER_OPTIONS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`flex items-center justify-center gap-2 px-4 h-12 rounded-xl text-sm font-bold transition-all ${
                    filter === value
                      ? "bg-primary text-white shadow-md shadow-primary/20"
                      : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={() => fetchItems(true)}
              disabled={refreshing}
              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* GALLERY GRID */}
        {filteredItems.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  key={item._id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="group bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  {/* MEDIA */}
                  <div
                    className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
                    onClick={() => setPreviewItem(item)}
                  >
                    {isVideo(item) ? (
                      <>
                        {item.thumbnail ? (
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_IMAGE;
                            }}
                          />
                        ) : (
                          <video
                            src={item.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}

                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-white/95 shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Play className="w-6 h-6 text-primary ml-1" fill="currentColor" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <img
                        src={item.url || FALLBACK_IMAGE}
                        alt={item.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        onError={(e) => {
                          console.error("Image failed:", item.url);
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    )}

                    {/* TYPE BADGE */}
                    <div className="absolute top-3 left-3 z-10">
                      <MediaTypeBadge type={item.mediaType} variant="dark" />
                    </div>

                    {/* DELETE */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item._id);
                      }}
                      disabled={deleteId === item._id}
                      className="absolute top-3 right-3 z-20 w-9 h-9 rounded-xl bg-red-500/90 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all disabled:opacity-100"
                      title="Delete"
                    >
                      {deleteId === item._id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>

                    {/* VIEW HINT */}
                    <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-black/60 backdrop-blur-md text-white text-xs font-bold text-center py-2 rounded-lg">
                        Click to preview
                      </div>
                    </div>
                  </div>

                  {/* INFO */}
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] uppercase tracking-wider font-black text-primary truncate">
                        {item.category}
                      </span>
                      {item.createdAt && (
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-800 truncate" title={item.title}>
                      {item.title}
                    </h3>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* EMPTY STATE */
          <div className="bg-white border border-slate-200 rounded-3xl py-20 px-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-slate-100 mx-auto flex items-center justify-center mb-5">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-xl font-black text-slate-800">No media found</h3>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              {items.length === 0
                ? "Your gallery is empty. Upload your first image or video."
                : "Try changing your search or filter."}
            </p>
            {items.length === 0 && (
              <button
                onClick={() => setShowModal(true)}
                className="mt-6 inline-flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold hover:bg-primary/90 transition-all"
              >
                <Plus className="w-5 h-5" />
                Upload Media
              </button>
            )}
          </div>
        )}
      </main>

      {/* =====================================================
          UPLOAD MODAL
      ===================================================== */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
            onClick={closeUploadModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              {/* HEADER */}
              <div className="flex items-center justify-between px-6 md:px-7 py-5 border-b border-slate-100">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-900">
                    Upload Media
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Add an image or video to your gallery
                  </p>
                </div>
                <button
                  onClick={closeUploadModal}
                  disabled={uploading}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* FORM */}
              <form
                onSubmit={handleUpload}
                className="p-6 md:p-7 space-y-5 max-h-[calc(100vh-150px)] overflow-y-auto"
              >
                {/* FILE */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Media File
                  </label>
                  <div
                    className={`relative border-2 border-dashed rounded-2xl overflow-hidden transition-colors ${
                      preview
                        ? "border-primary/30 bg-slate-50"
                        : "border-slate-200 hover:border-primary/50 hover:bg-primary/[0.02]"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileChange}
                      disabled={uploading}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed"
                    />

                    {preview ? (
                      <div className="relative h-64 bg-slate-100">
                        {fileType === "video" ? (
                          <video
                            src={preview}
                            controls
                            playsInline
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-full object-contain"
                          />
                        )}
                        <div className="absolute top-3 left-3 pointer-events-none">
                          <MediaTypeBadge type={fileType} variant="dark" />
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 px-5 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 mx-auto flex items-center justify-center mb-4">
                          <Upload className="w-6 h-6 text-primary" />
                        </div>
                        <p className="text-sm font-bold text-slate-700">
                          Click to select a file
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          JPG, PNG, WEBP, MP4, WebM and more
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* TITLE */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter media title"
                    disabled={uploading}
                    required
                    className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-60"
                  />
                </div>

                {/* CATEGORY */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Events, Nature, Projects"
                    disabled={uploading}
                    required
                    className="w-full h-12 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-60"
                  />
                </div>

                {/* FILE INFO */}
                {file && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0">
                      {fileType === "video" ? (
                        <Video className="w-5 h-5 text-purple-500" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-700 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={
                    uploading || !file || !title.trim() || !category.trim()
                  }
                  className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-black flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Upload Media
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================
          PREVIEW MODAL
      ===================================================== */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPreviewItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl"
            >
              {/* CLOSE */}
              <button
                onClick={() => setPreviewItem(null)}
                className="absolute -top-12 right-0 w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>

              {/* MEDIA */}
              <div className="bg-black rounded-2xl overflow-hidden shadow-2xl">
                {isVideo(previewItem) ? (
                  <video
                    src={previewItem.url}
                    controls
                    autoPlay
                    playsInline
                    className="w-full max-h-[75vh] object-contain"
                  />
                ) : (
                  <img
                    src={previewItem.url}
                    alt={previewItem.title}
                    className="w-full max-h-[75vh] object-contain"
                  />
                )}
              </div>

              {/* INFO */}
              <div className="mt-4 bg-white rounded-2xl p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h3 className="font-black text-slate-900">
                      {previewItem.title}
                    </h3>
                    <p className="text-xs text-primary font-bold uppercase tracking-wider mt-1">
                      {previewItem.category}
                    </p>
                  </div>
                  <div className="w-fit">
                    <MediaTypeBadge type={previewItem.mediaType} variant="light" />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}