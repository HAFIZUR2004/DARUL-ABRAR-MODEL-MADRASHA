"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Users,
  GraduationCap,
  BookOpen,
  Heart,
  Mic2,
  Languages,
  Clock,
  MapPin,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import NoticeBoard from "@/components/NoticeBoard";
import { useLanguage } from "@/context/LanguageContext";
import Image from "next/image";

// ================= TYPES =================
interface IPrayerTimings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  [key: string]: string;
}

interface EventItem {
  _id: string;
  tag: string;
  dateBn: string;
  dateEn: string;
  titleBn: string;
  titleEn: string;
  timeBn: string;
  timeEn: string;
}

const staticSettings = {
  madrasaNameBn: "দারুল আবরার মডেল মাদরাসা",
  madrasaNameEn: "Darul Abrar Model Madrasa",
};

const stats = [
  { key: "students", value: "১6০+", icon: Users },
  { key: "teachers", value: "৫+", icon: GraduationCap },
  { key: "departments", value: "০3", icon: BookOpen },
  { key: "success", value: "১০০%", icon: Heart },
];

const deptCards = [
  {
    icon: Mic2,
    color: "bg-blue-500",
    titleKey: "departments.dept1Title",
    descKey: "departments.dept1Desc",
  },
  {
    icon: BookOpen,
    color: "bg-green-500",
    titleKey: "departments.dept2Title",
    descKey: "departments.dept2Desc",
  },
  {
    icon: GraduationCap,
    color: "bg-amber-500",
    titleKey: "departments.dept3Title",
    descKey: "departments.dept3Desc",
  },
  {
    icon: Languages,
    color: "bg-purple-500",
    titleKey: "departments.dept4Title",
    descKey: "departments.dept4Desc",
  },
];

// ================= HELPER FUNCTION FOR LOCAL TIME =================
const formatToLocalTime = (timeString: string | undefined, lang: string) => {
  if (!timeString) return "--:--";
  
  // API থেকে আসা সময় ফরম্যাট সাধারণত "05:15" (24-hour) হয়ে থাকে
  const [hours, minutes] = timeString.split(":").map(Number);
  
  let period = "";
  let hour12 = hours;

  if (lang === "bn") {
    // বাংলা টাইম ফরম্যাট
    if (hours >= 4 && hours < 6) period = "ভোর";
    else if (hours >= 6 && hours < 12) period = "সকাল";
    else if (hours === 12) period = "দুপুর";
    else if (hours > 12 && hours < 16) period = "দুপুর";
    else if (hours >= 16 && hours < 18) period = "বিকাল";
    else if (hours >= 18 && hours < 20) period = "সন্ধ্যা";
    else period = "রাত";

    // 24-hour থেকে 12-hour এ কনভার্ট
    if (hours > 12) hour12 = hours - 12;
    if (hours === 0) hour12 = 12;

    // বাংলা সংখ্যায় কনভার্ট
    const bnNum = (num: number) => String(num).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[parseInt(d)]);
    
    return `${period} ${bnNum(hour12)}:${bnNum(minutes)}`;
  } else {
    // ইংরেজি টাইম ফরম্যাট
    if (hours > 12) hour12 = hours - 12;
    if (hours === 0) hour12 = 12;
    period = hours >= 12 ? "PM" : "AM";
    
    return `${hour12}:${String(minutes).padStart(2, "0")} ${period}`;
  }
};

export default function Home() {
  const { t, language } = useLanguage();
  
  // States
  const [prayerTimes, setPrayerTimes] = useState<IPrayerTimings | null>(null);
  const [loadingPrayer, setLoadingPrayer] = useState(true);
  
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  // ================= FETCH PRAYER TIMES =================
  useEffect(() => {
    let isMounted = true;
    const fetchPrayerTimes = async () => {
      try {
        const res = await fetch(
          "https://api.aladhan.com/v1/timingsByCity?city=Dhaka&country=Bangladesh&method=2",
          { cache: "no-store" },
        );
        const data = await res.json();
        if (data.code === 200 && isMounted) {
          setPrayerTimes(data.data.timings);
        }
      } catch (err) {
        console.error("Failed to fetch prayer times", err);
      } finally {
        if (isMounted) setLoadingPrayer(false);
      }
    };
    fetchPrayerTimes();
    return () => {
      isMounted = false;
    };
  }, []);

  // ================= FETCH DYNAMIC EVENTS =================
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoadingEvents(true);
        const res = await fetch("/api/events", { cache: "no-store" });
        const result = await res.json();
        if (res.ok && result.success) {
          setEvents(result.data || []);
        }
      } catch (error) {
        console.error("Failed to load events", error);
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchEvents();
  }, []);

  const madrasaName =
    language === "bn"
      ? staticSettings.madrasaNameBn
      : staticSettings.madrasaNameEn;

  const prayers = [
    { nameBn: "ফজর", nameEn: "Fajr", time: prayerTimes?.Fajr, iqamah: "5:15 AM" },
    { nameBn: "যোহর", nameEn: "Zuhr", time: prayerTimes?.Dhuhr, iqamah: "1:30 PM" },
    { nameBn: "আসর", nameEn: "Asr", time: prayerTimes?.Asr, iqamah: "4:45 PM" },
    { nameBn: "মাগরিব", nameEn: "Maghrib", time: prayerTimes?.Maghrib, iqamah: "3:45 AM" },
    { nameBn: "এশা", nameEn: "Isha", time: prayerTimes?.Isha, iqamah: "8:00 PM" },
    { nameBn: "জুমা", nameEn: "Jummah", time: prayerTimes?.Dhuhr, iqamah: "1:30 PM" },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[68vh] lg:min-h-[72vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          {/* ✅ ভিডিও ব্যাকগ্রাউন্ড */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover object-center scale-105"
          >
            <source src="/images/herovideo.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          {/* 🎯 ওভারলে অপাসিটি কমিয়ে হালকা করা হলো (ভিডিওর সৌন্দর্য ফুটে উঠবে) */}
          <div className="absolute inset-0 bg-black/40" /> 
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="absolute -left-32 top-1/2 w-72 h-72 bg-secondary/10 rounded-full blur-3xl" />
        <div className="absolute -right-32 bottom-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="inline-flex items-center px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-secondary text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] shadow-lg shadow-black/10"
            >
              {t("hero.subtitle")}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="mt-7 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.08] tracking-tight text-white"
            >
              {madrasaName}
              <span className="block mt-2">
                <span className="relative inline-block text-secondary">
                  {language === "bn" ? "সমন্বয়" : "Education"}
                  <span className="absolute left-0 -bottom-2 w-2/3 h-[3px] bg-secondary/70 rounded-full" />
                </span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-7 max-w-2xl text-base sm:text-lg md:text-xl leading-8 text-white/90"
            >
              {t("hero.title")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="mt-9"
            >
              <Link
                href="/admission"
                className="inline-flex items-center justify-center px-8 sm:px-10 py-4 rounded-xl bg-secondary hover:bg-secondary/90 text-white font-bold text-base sm:text-lg shadow-xl shadow-secondary/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-secondary/30 active:translate-y-0"
              >
                {t("hero.cta")}
              </Link>
            </motion.div>

            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "120px", opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="mt-10 h-[2px] bg-secondary/70 rounded-full"
            />
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent pointer-events-none" />
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-8 rounded-3xl card-shadow text-center space-y-4 border border-accent/50 group hover:border-primary/30 transition-all"
            >
              <div className="inline-flex p-4 bg-primary/5 rounded-2xl text-primary group-hover:bg-primary group-hover:text-white transition-all">
                <stat.icon className="w-8 h-8" />
              </div>
              <div className="text-4xl font-bold text-primary">{stat.value}</div>
              <div className="text-sm text-ink/60 font-bold uppercase tracking-wider">
                {t(`home.stats.${stat.key}`)}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Prayer Times Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-[2.5rem] p-6 md:p-12 border border-accent shadow-xl shadow-primary/5 relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 md:mb-12 gap-4">
            <div className="space-y-1 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-black text-primary tracking-tight">
                {language === "bn" ? "নামাজের সময়সূচী" : "Prayer Times"}
              </h2>
              <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-600 font-bold">
                <MapPin className="w-4 h-4" />
                <span className="text-xs md:text-sm uppercase tracking-widest">
                  Dhaka, Bangladesh
                </span>
              </div>
            </div>
            <div className="px-6 py-2.5 md:px-8 md:py-3 bg-primary/5 rounded-2xl border border-primary/10 text-primary font-bold shadow-sm text-sm md:text-base">
              {new Date().toLocaleDateString(
                language === "bn" ? "bn-BD" : "en-US",
                { weekday: "long", day: "numeric", month: "long" },
              )}
            </div>
          </div>

          {loadingPrayer ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <Loader2 className="w-12 h-12 animate-spin text-emerald-600" />
              <p className="text-sm text-ink/40 font-bold uppercase tracking-widest">
                Fetching Live Timings...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
              {prayers.map((prayer, idx) => (
                <div
                  key={idx}
                  className="bg-white p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] text-center space-y-3 md:space-y-4 border border-gray-100 shadow-sm hover:shadow-md transition-all group relative"
                >
                  <div className="w-12 h-12 md:w-16 md:h-16 border-2 border-dashed border-emerald-600/50 rounded-full flex items-center justify-center mx-auto text-emerald-700 group-hover:border-solid group-hover:bg-emerald-50 transition-all">
                    <Clock className="w-6 h-6 md:w-8 md:h-8" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-lg md:text-xl font-bold text-gray-900 tracking-tight">
                      {language === "bn" ? prayer.nameBn : prayer.nameEn}
                    </h3>
                    {/* 🎯 বাংলাদেশ লোকাল টাইম ফরম্যাট (যেমন: ভোর ৫:১৫) */}
                    <p className="text-sm md:text-base font-bold text-gray-600 tracking-tight">
                      {formatToLocalTime(prayer.time, language)}
                    </p>
                  </div>
                  <div className="pt-2 md:pt-3 border-t border-gray-50">
                    <p className="text-[10px] md:text-[11px] font-bold text-gray-400 uppercase tracking-tighter">
                      Iqamah: <span className="text-gray-900">{prayer.iqamah}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </section>

      {/* Principal + Notice Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          
          {/* Principal Card */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl p-6 md:p-10 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
              
              {/* Background decorative element */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20 transition-all group-hover:bg-primary/10"></div>

              <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10">
                
                {/* Principal Image - Responsive Circle on Mobile, Rounded on Desktop */}
                <div className="relative w-36 h-36 md:w-52 md:h-64 shrink-0 rounded-full md:rounded-[2rem] overflow-hidden border-4 md:border-8 border-white shadow-xl ring-1 ring-slate-100">
                  <Image
                    src="https://i.ibb.co.com/1JvdQjbk/Gemini-Generated-Image-1t0mu11t0mu11t0m.jpg"
                    alt="Principal"
                    fill
                    className="object-cover object-top"
                  />
                </div>

                {/* Principal Text */}
                <div className="flex-1 text-center md:text-left space-y-4 mt-2 md:mt-0">
                  <div className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider mb-2">
                    {t("home.principalMessageTitle")}
                  </div>
                  
                  <h2 className="text-2xl md:text-3xl font-black text-primary">
                    {t("home.principalGreeting")}
                  </h2>
                  
                  <p className="text-slate-600 text-sm md:text-base leading-relaxed italic relative">
                    <span className="text-3xl text-primary/20 absolute -top-4 -left-2 md:-left-4">"</span>
                    {t("home.principalQuote")}
                  </p>
                  
                  <div className="pt-4 border-t border-slate-100 inline-block w-full md:w-auto">
                    <h4 className="font-bold text-slate-800 text-lg">
                      {t("home.principalName")}
                    </h4>
                    <p className="text-sm text-primary/70 font-medium">
                      {t("home.principalRole")}
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Notice Board */}
          <div className="lg:col-span-1 mt-2 lg:mt-0">
            <div className="h-full bg-white rounded-3xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
              <NoticeBoard />
            </div>
          </div>

        </div>
      </section>

      {/* Departments Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="space-y-3">
            <div className="inline-block px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-bold uppercase tracking-wider">
              {t("home.deptSectionTitle")}
            </div>
            <p className="text-ink/60 max-w-xl">
              {t("home.deptSectionSubtitle")}
            </p>
          </div>
          <Link
            href="/departments"
            className="flex items-center space-x-2 text-primary font-bold hover:text-secondary transition-colors shrink-0"
          >
            <span>{t("home.deptViewAll")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {deptCards.map((dept, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group bg-white rounded-2xl p-6 card-shadow border border-accent/50 hover:border-primary/30 hover:-translate-y-1 transition-all space-y-4"
            >
              <div
                className={`w-14 h-14 ${dept.color}/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}
              >
                <dept.icon
                  className={`w-7 h-7 ${dept.color.replace("bg-", "text-")}`}
                />
              </div>
              <h3 className="text-lg font-bold text-primary">
                {t(dept.titleKey)}
              </h3>
              <p className="text-sm text-ink/60 leading-relaxed line-clamp-2">
                {t(dept.descKey)}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Education Features */}
      <section className="bg-primary/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 space-y-4">
            <h2 className="inline-block px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-bold uppercase tracking-wider">
              {language === "bn" ? "আমাদের বিশেষত্ব" : "Our Speciality"}
            </h2>
            <p className="text-ink/60 max-w-xl">
              {language === "bn"
                ? "আধুনিক ও দ্বীনি শিক্ষার এক অপূর্ব সমন্বয়"
                : "A perfect blend of modern and Islamic education"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "হিফজুল কুরআন",
                desc: "আন্তর্জাতিক মানের হাফেজ গড়ার লক্ষ্যে বিশেষ তত্ত্বাবধান।",
                icon: "📖",
              },
              {
                title: "আধুনিক কারিকুলাম",
                desc: "দ্বীনি শিক্ষার সাথে ইংরেজি ও গণিতের বিশেষ পাঠদান।",
                icon: "🎓",
              },
              {
                title: "নৈতিক উন্নয়ন",
                desc: "ছাত্রদের আদব ও আখলাক গঠনে সার্বক্ষণিক মেন্টরিং।",
                icon: "🌟",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="bg-white p-10 rounded-[2.5rem] card-shadow border border-accent/50 hover:border-emerald-500/30 transition-all group"
              >
                <div className="text-5xl mb-6 group-hover:scale-110 transition-transform inline-block">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-black text-primary mb-3">
                  {feature.title}
                </h3>
                <p className="text-ink/60 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Infrastructure */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl font-black text-primary leading-tight">
              {language === "bn"
                ? "উন্নত ক্যাম্পাস ও নিরাপদ পরিবেশ"
                : "Modern Campus & Safe Environment"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                "ডিজিটাল ক্লাসরুম",
                "সমৃদ্ধ লাইব্রেরি",
                "বিশুদ্ধ পানি ও খাবার",
                "নিরাপদ হোস্টেল",
                "সিসিটিভি নিরাপত্তা",
                "খেলার মাঠ",
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 font-bold text-ink/70"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-xs">
                    ✓
                  </div>
                  {item}
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-primary font-black border-b-2 border-primary pb-1"
            >
              বিস্তারিত দেখুন <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="relative h-[400px] rounded-[3rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-all duration-500">
            <Image
              src="https://i.postimg.cc/vHL75kH0/moon.jpg"
              alt="Campus"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-primary/20 hover:bg-transparent transition-all"></div>
          </div>
        </div>
      </section>

      {/* ================= DYNAMIC UPCOMING EVENTS ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-12">
          <h2 className=" inline-block px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-bold uppercase tracking-wider">
            {language === "bn" ? "আসন্ন ইভেন্ট" : "Upcoming Events"}
          </h2>
          <div className="h-1 flex-1 mx-8 bg-accent/30 hidden md:block"></div>
        </div>
        
        {loadingEvents ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-sm text-ink/50 font-bold uppercase tracking-wider">Loading Events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-accent">
            <p className="text-ink/50 font-bold text-lg">
              {language === "bn" ? "কোনো ইভেন্ট নেই" : "No events available"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {events.map((event) => (
              <motion.div
                key={event._id}
                whileHover={{ x: 10 }}
                className="bg-white rounded-3xl p-8 border border-accent flex items-center gap-8 group cursor-pointer shadow-sm hover:shadow-md transition-all"
              >
                <div className="bg-primary text-white p-6 rounded-2xl text-center min-w-[100px] group-hover:bg-secondary transition-colors">
                  <span className="block text-2xl font-black leading-none">
                    {/* ডাটাবেস থেকে সরাসরি আসা ডেট ব্যবহার করা হলো */}
                    {language === "bn" ? event.dateBn : event.dateEn}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-primary group-hover:text-secondary transition-colors">
                    {language === "bn" ? event.titleBn : event.titleEn}
                  </h3>
                  <div className="flex items-center gap-4 text-sm font-bold text-ink/40">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />{" "}
                      {language === "bn" ? event.timeBn : event.timeEn}
                    </span>
                    <span className="text-xl">{event.tag}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="mx-4 sm:mx-6 lg:mx-8 xl:mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative bg-primary rounded-3xl overflow-hidden px-8 py-16 md:px-16 text-white text-center"
        >
          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <div className="text-5xl">🕌</div>
            <h2 className="text-3xl md:text-5xl font-bold leading-tight">
              {t("home.ctaTitle")}
            </h2>
            <p className="text-white/70 text-lg">{t("home.ctaSubtitle")}</p>
            <Link
              href="/admission"
              className="bg-secondary hover:bg-secondary/90 text-white px-10 py-4 rounded-2xl font-bold text-lg transition-all transform hover:scale-105 inline-flex items-center shadow-xl shadow-black/20"
            >
              {t("home.ctaButton")} <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}