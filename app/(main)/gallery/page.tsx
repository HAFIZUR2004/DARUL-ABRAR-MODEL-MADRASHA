"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Search,
  Image as ImageIcon,
  SlidersHorizontal,
  Play,
  Video,
  Download,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface GalleryItem {
  _id: string;
  title: string;
  url: string;
  category: string;
  mediaType?: "image" | "video";
  thumbnail?: string;
  publicId?: string;
  resourceType?: "image" | "video";
  createdAt?: string;
  updatedAt?: string;
}

/* =========================================================
   FALLBACK IMAGE
========================================================= */

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23f1f5f9'/%3E%3Cg fill='%2394a3b8'%3E%3Ccircle cx='400' cy='240' r='55'/%3E%3Cpath d='M220 500l160-180 100 110 80-90 180 160H220z'/%3E%3C/g%3E%3Ctext x='400' y='550' text-anchor='middle' fill='%2364748b' font-size='24' font-family='Arial'%3EImage unavailable%3C/text%3E%3C/svg%3E";

/* =========================================================
   MEDIA TYPE
========================================================= */

function getMediaType(item: GalleryItem): "image" | "video" {
  if (item.mediaType) {
    return item.mediaType;
  }

  if (item.resourceType === "video") {
    return "video";
  }

  if (item.url?.includes("/video/upload/")) {
    return "video";
  }

  if (/\.(mp4|webm|mov|avi|mkv)(\?.*)?$/i.test(item.url || "")) {
    return "video";
  }

  return "image";
}

/* =========================================================
   CLOUDINARY DOWNLOAD URL
========================================================= */

function getDownloadUrl(url: string) {
  if (!url) return "";

  if (url.includes("/upload/")) {
    return url.replace("/upload/", "/upload/fl_attachment/");
  }

  return url;
}

/* =========================================================
   COMPONENT
========================================================= */

export default function Gallery() {
  const { t } = useLanguage();

  /* =======================================================
     STATES
  ======================================================= */

  const [images, setImages] = useState<GalleryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [loading, setLoading] = useState(true);

  /* =======================================================
     FETCH GALLERY
  ======================================================= */

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        setLoading(true);

        const response = await fetch("/api/gallery", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error || "Failed to load gallery"
          );
        }

        if (data.success) {
          setImages(
            Array.isArray(data.data) ? data.data : []
          );
        }
      } catch (error) {
        console.error("Gallery Load Error:", error);
        setImages([]);
      } finally {
        setLoading(false);
      }
    };

    fetchGallery();
  }, []);

  /* =======================================================
     ALL FILTER
  ======================================================= */

  const filterAll = t("gallery.filterAll") || "All";

  /* =======================================================
     DEFAULT FILTER
  ======================================================= */

  useEffect(() => {
    setActiveFilter(filterAll);
  }, [filterAll]);

  /* =======================================================
     NORMALIZED DATA
  ======================================================= */

  const normalizedImages = useMemo(() => {
    return images.map((item) => ({
      ...item,
      mediaType: getMediaType(item),
    }));
  }, [images]);

  /* =======================================================
     CATEGORIES
  ======================================================= */

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        normalizedImages
          .map((item) => item.category?.trim())
          .filter(Boolean)
      )
    );

    return [filterAll, ...uniqueCategories];
  }, [normalizedImages, filterAll]);

  /* =======================================================
     SEARCH + FILTER
  ======================================================= */

  const filteredImages = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return normalizedImages.filter((item) => {
      const matchesFilter =
        activeFilter === filterAll ||
        item.category === activeFilter;

      const matchesSearch =
        !search ||
        item.title?.toLowerCase().includes(search) ||
        item.category?.toLowerCase().includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [
    normalizedImages,
    activeFilter,
    searchQuery,
    filterAll,
  ]);

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#F8FAFC] px-4">
        <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary sm:h-12 sm:w-12" />

        <p className="animate-pulse text-center font-medium text-slate-500">
          {t("gallery.loading") || "Loading gallery..."}
        </p>
      </div>
    );
  }

  /* =======================================================
     MAIN
  ======================================================= */

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8FAFC] pb-16 sm:pb-20 md:pb-24">

      {/* ===================================================
          HERO
      =================================================== */}

      <section className="relative overflow-hidden bg-primary px-4 pb-24 pt-16 sm:pb-28 sm:pt-20 md:pb-32 md:pt-24">
        {/* Background */}
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('https://i.postimg.cc/vHL75kH0/moon.jpg')",
            opacity: 0.2,
          }}
        />

        {/* Decorative blur */}
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div className="absolute left-0 top-0 h-40 w-40 rounded-full bg-white blur-3xl sm:left-10 sm:top-10 sm:h-64 sm:w-64" />

          <div className="absolute bottom-0 right-0 h-56 w-56 rounded-full bg-secondary blur-3xl sm:h-96 sm:w-96" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-4xl space-y-6 text-center sm:space-y-8">

          <div className="space-y-3">
            <motion.h1
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
              }}
              className="text-3xl font-black text-white sm:text-4xl md:text-5xl lg:text-6xl"
            >
              {t("gallery.title") || "Gallery"}
            </motion.h1>

            <motion.p
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.5,
                delay: 0.1,
              }}
              className="mx-auto max-w-2xl px-2 text-sm font-light leading-6 text-white/70 sm:text-base md:text-lg"
            >
              {t("gallery.subtitle") ||
                "Explore our latest images and videos."}
            </motion.p>
          </div>

          {/* Search */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.4,
            }}
            className="relative mx-auto w-full max-w-2xl"
          >
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 sm:left-5" />

            <input
              type="text"
              placeholder="Search images and videos..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              className="w-full rounded-2xl bg-white py-4 pl-12 pr-4 text-sm text-slate-800 shadow-2xl outline-none transition focus:ring-4 focus:ring-secondary/20 sm:py-5 sm:pl-14 sm:pr-6 sm:text-base md:text-lg"
            />
          </motion.div>
        </div>
      </section>

      {/* ===================================================
          CONTENT
      =================================================== */}

      <div className="relative z-20 mx-auto -mt-8 w-full max-w-7xl px-3 sm:-mt-10 sm:px-4 md:-mt-12">

        {/* =================================================
            FILTER
        ================================================= */}

        <div className="mb-8 flex w-full justify-center sm:mb-10 md:mb-12">
          <div className="flex w-full max-w-full flex-wrap items-center justify-center gap-2 overflow-x-auto rounded-3xl border border-white/50 bg-white/90 p-2 shadow-xl backdrop-blur-md sm:w-auto sm:gap-2">
            
            <div className="hidden items-center border-r border-slate-100 px-3 py-2 md:flex">
              <SlidersHorizontal className="h-5 w-5 text-slate-400" />
            </div>

            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setActiveFilter(category)
                }
                className={`whitespace-nowrap rounded-2xl px-4 py-2 text-xs font-bold transition-all sm:px-5 sm:py-2.5 sm:text-sm ${
                  activeFilter === category
                    ? "bg-secondary text-white shadow-lg shadow-secondary/20"
                    : "bg-transparent text-slate-600 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* =================================================
            GALLERY GRID
        ================================================= */}

        {filteredImages.length > 0 ? (
          <motion.div
            layout
            className="columns-1 gap-4 space-y-4 sm:columns-2 sm:gap-5 sm:space-y-5 lg:columns-3 lg:gap-6 lg:space-y-6"
          >
            <AnimatePresence mode="popLayout">
              {filteredImages.map((item) => {
                const mediaType = getMediaType(item);

                return (
                  <motion.div
                    layout
                    key={item._id}
                    initial={{
                      opacity: 0,
                      y: 20,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.95,
                    }}
                    transition={{
                      duration: 0.3,
                    }}
                    /*
                     * IMPORTANT:
                     * No onClick here.
                     * Image/video click will NOT zoom/open.
                     */
                    className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-md transition-shadow duration-300 hover:shadow-xl sm:mb-5 lg:mb-6"
                  >
                    {/* =================================================
                        IMAGE
                    ================================================= */}

                    {mediaType === "image" ? (
                      <div className="relative overflow-hidden bg-slate-100">

                        <img
                          src={
                            item.url ||
                            FALLBACK_IMAGE
                          }
                          alt={item.title}
                          loading="lazy"
                          draggable={false}
                          className="pointer-events-none block h-auto max-h-[700px] min-h-[160px] w-full select-none object-cover sm:min-h-[180px]"
                          onError={(event) => {
                            event.currentTarget.src =
                              FALLBACK_IMAGE;
                          }}
                        />

                        {/* Image Overlay */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        {/* Category + Title */}
                        <div className="pointer-events-none absolute bottom-0 left-0 right-0 translate-y-2 p-4 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:p-5">
                          <p className="text-[9px] font-black uppercase tracking-widest text-secondary-light sm:text-[10px]">
                            {item.category}
                          </p>

                          <h3 className="mt-1 line-clamp-2 text-base font-bold sm:text-lg">
                            {item.title}
                          </h3>
                        </div>

                        {/* =================================================
                            DOWNLOAD BUTTON
                        ================================================= */}

                        <a
                          href={getDownloadUrl(item.url)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          aria-label={`Download ${item.title}`}
                          title="Download"
                          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-secondary hover:text-white active:scale-95 sm:right-4 sm:top-4 sm:h-11 sm:w-11"
                        >
                          <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                        </a>
                      </div>
                    ) : (
                      /* =================================================
                         VIDEO
                      ================================================= */

                      <div className="relative overflow-hidden bg-slate-900">

                        <video
                          src={item.url}
                          poster={
                            item.thumbnail ||
                            undefined
                          }
                          muted
                          playsInline
                          preload="metadata"
                          controls={false}
                          className="pointer-events-none block max-h-[700px] min-h-[200px] w-full select-none object-cover sm:min-h-[240px]"
                        />

                        {/* Video label */}
                        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-purple-600 px-2.5 py-1.5 text-[10px] font-bold text-white shadow-lg sm:left-4 sm:top-4 sm:px-3 sm:text-xs">
                          <Video className="h-3.5 w-3.5" />
                          VIDEO
                        </div>

                        {/* Play Icon - visual only */}
                        <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-primary shadow-xl sm:h-14 sm:w-14">
                          <Play
                            className="ml-1 h-5 w-5 sm:h-6 sm:w-6"
                            fill="currentColor"
                          />
                        </div>

                        {/* Video Overlay */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        {/* Video title */}
                        <div className="pointer-events-none absolute bottom-0 left-0 right-0 translate-y-2 p-4 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:p-5">
                          <p className="text-[9px] font-black uppercase tracking-widest text-secondary-light sm:text-[10px]">
                            {item.category}
                          </p>

                          <h3 className="mt-1 line-clamp-2 text-base font-bold sm:text-lg">
                            {item.title}
                          </h3>
                        </div>

                        {/* =================================================
                            VIDEO DOWNLOAD BUTTON
                        ================================================= */}

                        <a
                          href={getDownloadUrl(item.url)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          aria-label={`Download ${item.title}`}
                          title="Download"
                          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-secondary hover:text-white active:scale-95 sm:right-4 sm:top-4 sm:h-11 sm:w-11"
                        >
                          <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                        </a>
                      </div>
                    )}

                    {/* =================================================
                        CARD INFO
                    ================================================= */}

                    <div className="flex items-center justify-between gap-3 bg-white px-4 py-3 sm:px-5 sm:py-4">

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                          {item.title}
                        </h3>

                        <p className="mt-0.5 truncate text-xs capitalize text-slate-400 sm:text-sm">
                          {item.category}
                        </p>
                      </div>

                      {/* Small Download Icon */}
                      <a
                        href={getDownloadUrl(item.url)}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) =>
                          event.stopPropagation()
                        }
                        aria-label={`Download ${item.title}`}
                        title="Download"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-all hover:bg-secondary hover:text-white active:scale-95 sm:h-10 sm:w-10"
                      >
                        <Download className="h-4 w-4 sm:h-5 sm:w-5" />
                      </a>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* =================================================
             EMPTY STATE
          ================================================= */

          <div className="px-4 py-24 text-center sm:py-32 md:py-40">
            <ImageIcon className="mx-auto mb-5 h-14 w-14 text-slate-200 sm:h-16 sm:w-16" />

            <h3 className="text-xl font-bold text-slate-800 sm:text-2xl">
              {t("gallery.notFound") ||
                "No media found"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              No images or videos match your current
              search or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFilter(filterAll);
              }}
              className="mt-4 font-bold text-primary hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}