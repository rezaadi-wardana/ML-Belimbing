import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import * as tf from "@tensorflow/tfjs";
import { translations } from "./translations";

function App() {
  const [lang, setLang] = useState("id");
  const t = translations[lang];

  const [isHovered, setIsHovered] = useState(false);
  const [activeTab, setActiveTab] = useState("sejarah");
  const [activeSection, setActiveSection] = useState("home");

  // ML States
  const [model, setModel] = useState(null);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);

  const imageRef = useRef(null);
  const fileInputRef = useRef(null);

  const LABELS = [
    "Carambola Anthracnose Disease",
    "Carambola Bed Bugs Disease",
    "Carambola Fruit Borer Disease",
    "Carambola Healthy Fruits",
  ];

  const INDONESIAN_LABELS = {
    "Carambola Anthracnose Disease": {
      name:
        lang === "id"
          ? "Antraknosa (Bercak Jamur)"
          : "Anthracnose (Fungal Spot)",
      desc:
        lang === "id"
          ? "Terdapat lesi coklat kemerahan pada buah/daun yang menandakan infeksi awal jamur Colletotrichum. Segera lakukan tindakan pencegahan."
          : "Reddish-brown lesions on fruits/leaves indicating early Colletotrichum fungus infection. Take immediate preventive action.",
      status: lang === "id" ? "Perlu Perhatian" : "Needs Attention",
      color: "red",
    },
    "Carambola Bed Bugs Disease": {
      name:
        lang === "id" ? "Serangan Kutu Busuk (Bed Bugs)" : "Bed Bugs Attack",
      desc:
        lang === "id"
          ? "Ditemukan tanda-tanda kerusakan akibat hama kutu yang menghisap cairan tanaman. Dapat menyebabkan pertumbuhan terhambat."
          : "Signs of damage found from pest bugs sucking plant sap. Can cause stunted growth.",
      status: lang === "id" ? "Perlu Perhatian" : "Needs Attention",
      color: "red",
    },
    "Carambola Fruit Borer Disease": {
      name: lang === "id" ? "Penggerek Buah (Fruit Borer)" : "Fruit Borer",
      desc:
        lang === "id"
          ? "Terdapat lubang bekas gigitan atau jalan masuk larva hama penggerek. Buah yang terserang biasanya akan membusuk dan gugur."
          : "Bite marks or entry holes of borer larvae found. Attacked fruits usually rot and fall off.",
      status: lang === "id" ? "Bahaya" : "Danger",
      color: "orange",
    },
    "Carambola Healthy Fruits": {
      name: lang === "id" ? "Buah Belimbing Sehat" : "Healthy Starfruit",
      desc:
        lang === "id"
          ? "Tidak terdeteksi adanya penyakit atau hama pada gambar. Pertahankan kondisi perawatan saat ini."
          : "No disease or pest detected in the image. Maintain current care conditions.",
      status: lang === "id" ? "Aman" : "Safe",
      color: "lime",
    },
  };

  useEffect(() => {
    async function loadModel() {
      try {
        console.log("Loading model...");
        // The model is a GraphModel (converted SavedModel), so we use loadGraphModel
        const loadedModel = await tf.loadGraphModel("/model/model.json");
        setModel(loadedModel);
        console.log("Model loaded successfully");
      } catch (error) {
        console.error("Failed to load model:", error);
      } finally {
        setIsModelLoading(false);
      }
    }
    loadModel();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        "home",
        "warisan",
        "detection",
        "institutions",
        "pengenalan",
        "budidaya",
        "penyebaran",
        "pertanyaan",
      ];
      // Use a slightly offset scroll position to trigger earlier when scrolling down
      const scrollPosition = window.scrollY + window.innerHeight / 3;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    // Call once initially to set correct state
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert(t.detection.alertTipe);
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        setPredictionResult(null); // Reset previous result
      };
      reader.readAsDataURL(file);
    }
  };

  const predictImage = async () => {
    if (!model || !imageRef.current) return;

    setIsPredicting(true);
    try {
      // Create a tensor from the image
      // Model expects [1, 150, 150, 1] (Grayscale)
      const tensor = tf.browser
        .fromPixels(imageRef.current, 1)
        .resizeNearestNeighbor([150, 150])
        .toFloat()
        .div(tf.scalar(255.0))
        .expandDims();

      const predictions = await model.predict(tensor).data();

      // Get the highest probability
      const maxProbability = Math.max(...predictions);
      const classIndex = predictions.indexOf(maxProbability);
      const className = LABELS[classIndex];

      setPredictionResult({
        class: className,
        confidence: (maxProbability * 100).toFixed(2),
        details: INDONESIAN_LABELS[className],
      });

      // Cleanup tensor to prevent memory leaks
      tensor.dispose();
    } catch (error) {
      console.error("Prediction error:", error);
      alert(t.detection.alertError);
    } finally {
      setIsPredicting(false);
    }
  };

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <a href="/">
            <div className="flex items-center gap-2 md:gap-3">
              <img
                src="./logo.png"
                alt=""
                className="w-8 h-8 md:w-12 md:h-12"
              />
              <span className="text-lime-950 text-lg md:text-2xl font-bold font-serif leading-none">
                BelimbingJingga <span className="hidden sm:inline">AI</span>
              </span>
            </div>
          </a>
          <div className="hidden md:flex items-center gap-8">
            <a
              href="#home"
              className={`font-semibold pb-1 transition-colors ${activeSection === "home" || activeSection === "edukasi-section" ? "text-lime-950 border-b-2 border-amber-800" : "text-stone-600 hover:text-amber-800 border-b-2 border-transparent"}`}
            >
              {t.nav.home}
            </a>
            <a
              href="#detection"
              className={`font-semibold pb-1 transition-colors ${activeSection === "detection" ? "text-lime-950 border-b-2 border-amber-800" : "text-stone-600 hover:text-amber-800 border-b-2 border-transparent"}`}
            >
              {t.nav.deteksi}
            </a>
            <a
              href="#institutions"
              className={`font-semibold pb-1 transition-colors ${activeSection === "institutions" ? "text-lime-950 border-b-2 border-amber-800" : "text-stone-600 hover:text-amber-800 border-b-2 border-transparent"}`}
            >
              {t.nav.mitra}
            </a>
            <div className="relative group">
              <a
                href="#pengenalan"
                className={`font-semibold pb-1 transition-colors flex items-center gap-1 ${["pengenalan", "budidaya", "penyebaran", "pertanyaan"].includes(activeSection) ? "text-lime-950 border-b-2 border-amber-800" : "text-stone-600 hover:text-amber-800 border-b-2 border-transparent"}`}
              >
                {t.nav.edukasi}{" "}
                <span className="material-symbols-outlined text-[18px]">
                  expand_more
                </span>
              </a>
              <div className="absolute left-0 top-full pt-4 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <div className="bg-white rounded-xl shadow-xl border border-stone-200 flex flex-col overflow-hidden">
                  <a
                    href="#pengenalan"
                    className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors border-b border-stone-100"
                  >
                    {t.nav.pengenalan}
                  </a>
                  <a
                    href="#budidaya"
                    className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors border-b border-stone-100"
                  >
                    {t.nav.budidaya}
                  </a>
                  <a
                    href="#penyebaran"
                    className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors border-b border-stone-100"
                  >
                    {t.nav.penyebaran}
                  </a>
                  <a
                    href="#pertanyaan"
                    className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors"
                  >
                    {t.nav.pertanyaan}
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={() => setLang(lang === "id" ? "en" : "id")}
              className="flex items-center gap-1 md:gap-2 text-xs md:text-sm font-semibold text-stone-600 hover:text-amber-800 bg-stone-100 hover:bg-orange-50 px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg transition-colors border border-stone-200"
            >
              {lang === "id" ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 7410 3900"
                  width="16"
                  height="12"
                  className="md:w-[20px] md:h-[15px] rounded-sm shadow-sm border border-stone-200"
                >
                  <rect width="7410" height="3900" fill="#b22234" />
                  <path
                    d="M0,450H7410m0,600H0m0,600H7410m0,600H0m0,600H7410m0,600H0"
                    stroke="#fff"
                    strokeWidth="300"
                  />
                  <rect width="2964" height="2100" fill="#3c3b6e" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 3 2"
                  width="16"
                  height="12"
                  className="md:w-[20px] md:h-[15px] rounded-sm shadow-sm border border-stone-200"
                >
                  <rect width="3" height="2" fill="#fff" />
                  <rect width="3" height="1" fill="#ce1126" />
                </svg>
              )}
              <span className="hidden sm:inline">
                {lang === "id" ? "EN" : "ID"}
              </span>
            </button>
            <a
              href="#detection"
              className="bg-amber-800 hover:bg-amber-700 text-white px-3 py-2 md:px-5 md:py-2.5 rounded-lg md:rounded-xl text-xs md:text-base font-semibold transition-all shadow-md"
            >
              <span className="hidden sm:inline">{t.nav.mulai}</span>
              <span className="sm:hidden text-xs">
                {lang === "id" ? "Mulai ML" : "Start ML"}
              </span>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="relative w-full h-[80vh] min-h-[100vh] flex items-center justify-center overflow-hidden pt-20"
      >
        <div className="absolute inset-0 z-0">
          <img
            src="hero.png"
            alt="Kebun Belimbing"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-zinc-900/60 mix-blend-multiply" />
        </div>

        <motion.div
          className="relative z-10 max-w-4xl mx-auto px-6 text-center"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white font-serif leading-tight mb-4 md:mb-6"
            variants={fadeIn}
          >
            {t.hero.title1} <br className="hidden md:block" /> {t.hero.title2}
          </motion.h1>
          <motion.p
            className="text-base sm:text-lg md:text-xl text-gray-200 font-serif max-w-2xl mx-auto leading-relaxed mb-8 md:mb-10"
            variants={fadeIn}
          >
            {t.hero.desc}
          </motion.p>
          <motion.div
            variants={fadeIn}
            className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4"
          >
            <a
              href="#detection"
              className="bg-amber-800 hover:bg-amber-700 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-bold text-sm md:text-lg transition-all shadow-lg hover:shadow-amber-800/50"
            >
              {t.hero.btn1}
            </a>
            <a
              href="#edukasi"
              className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-bold text-sm md:text-lg transition-all"
            >
              {t.hero.btn2}
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-20 flex flex-col gap-24">
        {/* Heritage / Edukasi Section */}
        <section id="warisan" className="flex flex-col gap-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="text-amber-800 text-sm font-bold uppercase tracking-widest mb-2 block">
              {t.edukasi.subtitle}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-lime-950 font-serif leading-tight">
              {t.edukasi.title}
            </h2>
            <p className="mt-4 text-stone-600 font-serif text-lg">
              {t.edukasi.desc}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative h-[400px] rounded-3xl overflow-hidden shadow-2xl order-2 lg:order-1"
            >
              <img
                src="./belimbing.png"
                alt="Belimbing Jingga"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="order-1 lg:order-2 flex flex-col gap-6"
            >
              <div className="flex flex-wrap gap-2 mb-2">
                {Object.keys(t.edukasi.tabs).map((key) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === key ? "bg-amber-800 text-white shadow-md" : "bg-white text-stone-600 border border-stone-200 hover:bg-orange-50 hover:text-amber-800 hover:border-amber-800/30"}`}
                  >
                    {t.edukasi.tabs[key].title}
                  </button>
                ))}
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200/60 min-h-[200px]">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="text-2xl font-bold text-lime-950 font-serif mb-4">
                    {t.edukasi.tabs[activeTab].title}
                  </h3>
                  <p className="text-stone-600 leading-relaxed font-serif text-lg">
                    {t.edukasi.tabs[activeTab].content}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* <div className="w-full h-px bg-stone-200/60 my-4"></div> */}

        {/* ML CTA Banner */}
        <motion.div
          id="detection"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="w-full bg-gradient-to-r from-amber-800 to-lime-950 rounded-3xl p-10 md:p-16 flex flex-col items-center text-center text-white shadow-xl relative overflow-hidden scroll-mt-24"
        >
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-lime-400/20 rounded-full blur-3xl pointer-events-none"></div>

          <span className="material-symbols-outlined text-5xl mb-4 text-lime-400">
            psychology
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold font-serif mb-3 md:mb-4 relative z-10">
            {lang === "id" ? "Coba Teknologi AI Kami" : "Try Our AI Technology"}
          </h2>
          <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mb-6 md:mb-8 relative z-10">
            {lang === "id"
              ? "Unggah foto belimbing jingga Anda dan biarkan model Machine Learning kami menganalisis kesehatannya dalam hitungan detik."
              : "Upload a photo of your orange starfruit and let our Machine Learning model analyze its health in seconds."}
          </p>
          <button
            onClick={() => {
              const el = document.getElementById("detection-core");
              if (el) {
                const y = el.getBoundingClientRect().top + window.scrollY - 100;
                window.scrollTo({ top: y, behavior: "smooth" });
              }
            }}
            className="bg-white text-amber-800 px-8 py-4 rounded-xl font-bold text-lg hover:bg-orange-50 transition-colors shadow-lg flex items-center gap-2 relative z-10"
          >
            {lang === "id" ? "Mulai Analisis Sekarang" : "Start Analysis Now"}
            <span className="material-symbols-outlined">arrow_downward</span>
          </button>
        </motion.div>

        {/* Detection Section */}
        <section
          id="detection-core"
          className="grid grid-cols-1 lg:grid-cols-2 gap-12"
        >
          {/* Upload Area */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl shadow-lg border border-stone-200/60 p-8 flex flex-col gap-8 h-full"
          >
            <div className="border-b border-stone-200 pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-amber-800 text-sm font-bold uppercase tracking-widest mb-1 block">
                    {t.detection.subtitle}
                  </span>
                  <h2 className="text-3xl font-semibold text-lime-950 font-serif mb-2">
                    {t.detection.title}
                  </h2>
                </div>
                {isModelLoading ? (
                  <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full animate-pulse">
                    {t.detection.loading}
                  </span>
                ) : (
                  <span className="bg-lime-100 text-lime-800 text-xs px-2 py-1 rounded-full">
                    {t.detection.ready}
                  </span>
                )}
              </div>
              <p className="text-stone-600 font-serif mt-2">
                {t.detection.desc}
              </p>
            </div>

            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImageUpload}
            />

            <div
              className={`flex-grow border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 transition-all duration-300 ${isHovered ? "border-amber-600 bg-amber-50/50" : "border-amber-800/30 bg-gray-50"}`}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onDragOver={(e) => {
                e.preventDefault();
                setIsHovered(true);
              }}
              onDragLeave={() => setIsHovered(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsHovered(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  const event = { target: { files: e.dataTransfer.files } };
                  handleImageUpload(event);
                }
              }}
            >
              {imagePreview ? (
                <div className="relative w-full h-full min-h-[250px] flex flex-col items-center justify-center gap-6">
                  <img
                    ref={imageRef}
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-[250px] object-contain rounded-lg shadow-md"
                    crossOrigin="anonymous"
                  />
                  <div className="flex gap-4">
                    <button
                      onClick={() => fileInputRef.current.click()}
                      className="bg-white text-amber-800 border-2 border-amber-800 hover:bg-orange-50 px-6 py-2.5 rounded-xl font-semibold transition-colors shadow-sm text-sm"
                    >
                      {t.detection.btnGanti}
                    </button>
                    <button
                      onClick={predictImage}
                      disabled={isPredicting || isModelLoading}
                      className="bg-amber-800 hover:bg-amber-700 disabled:bg-stone-400 text-white px-8 py-2.5 rounded-xl font-semibold transition-colors shadow-sm flex items-center gap-2"
                    >
                      {isPredicting ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-lg">
                            sync
                          </span>
                          {t.detection.btnAnalisis}
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-lg">
                            search
                          </span>
                          {t.detection.btnMulai}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 bg-orange-500/10 rounded-2xl flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-amber-800 text-5xl">
                      upload_file
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-lime-950 mb-2">
                    {t.detection.dragDrop}
                  </h3>
                  <p className="text-stone-500 text-sm mb-8 text-center">
                    {t.detection.format}
                    <br />
                    {t.detection.focus}
                  </p>

                  <button
                    onClick={() => fileInputRef.current.click()}
                    className="bg-amber-800 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors shadow-sm flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">
                      image
                    </span>
                    {t.detection.btnPilih}
                  </button>
                </div>
              )}
            </div>
          </motion.div>

          {/* Results Area */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col gap-6"
          >
            <div className="bg-white rounded-2xl shadow-lg border border-stone-200/60 overflow-hidden h-full flex flex-col">
              <div className="bg-lime-950/5 px-6 py-4 border-b border-stone-200 flex justify-between items-center">
                <span className="text-lime-950 text-sm font-bold uppercase tracking-wider">
                  {t.detection.hasilTitle}
                </span>
                <div className="flex items-center gap-2">
                  {predictionResult ? (
                    <>
                      <span className="text-xs font-semibold text-lime-800">
                        {t.detection.statusSelesai}
                      </span>
                      <div className="w-3 h-3 rounded-full bg-lime-600"></div>
                    </>
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-stone-500">
                        {t.detection.statusTunggu}
                      </span>
                      <div className="w-3 h-3 rounded-full bg-stone-300"></div>
                    </>
                  )}
                </div>
              </div>

              <div className="p-6 md:p-8 flex-grow flex flex-col justify-center">
                {predictionResult ? (
                  <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                      <div className="max-w-[70%]">
                        <h3 className="text-2xl font-bold text-lime-950 font-serif mb-3 leading-tight">
                          {predictionResult.details.name}
                        </h3>
                        <div
                          className={`inline-flex items-center gap-2 bg-${predictionResult.details.color}-100 px-3 py-1.5 rounded-full border border-${predictionResult.details.color}-200`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full bg-${predictionResult.details.color}-600`}
                          ></div>
                          <span
                            className={`text-${predictionResult.details.color}-800 text-xs font-bold uppercase tracking-wide`}
                          >
                            {predictionResult.details.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-4xl md:text-5xl font-bold text-amber-800 font-serif">
                          {predictionResult.confidence}%
                        </div>
                        <div className="text-stone-500 text-sm font-medium mt-1 uppercase tracking-wider">
                          {t.detection.kepercayaan}
                        </div>
                      </div>
                    </div>

                    <div className="bg-orange-50 p-5 rounded-xl border border-orange-100">
                      <p className="text-stone-700 leading-relaxed font-serif">
                        {predictionResult.details.desc}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-stone-400 h-full py-12">
                    <span className="material-symbols-outlined text-6xl mb-4 opacity-50">
                      analytics
                    </span>
                    <p className="font-serif text-lg">
                      {t.detection.placeholder}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendations */}
            {predictionResult &&
              predictionResult.details.status !== "Aman" &&
              predictionResult.details.status !== "Safe" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-700">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col gap-3 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 bg-amber-800/10 rounded-xl flex items-center justify-center mb-2">
                      <span className="material-symbols-outlined text-amber-800">
                        cleaning_services
                      </span>
                    </div>
                    <h4 className="font-bold text-lime-950">
                      {t.detection.rekomendasi1}
                    </h4>
                    <p className="text-stone-600 text-sm">
                      {t.detection.rekDesc1}
                    </p>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col gap-3 hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 bg-lime-900/10 rounded-xl flex items-center justify-center mb-2">
                      <span className="material-symbols-outlined text-lime-900">
                        vaccines
                      </span>
                    </div>
                    <h4 className="font-bold text-lime-950">
                      {t.detection.rekomendasi2}
                    </h4>
                    <p className="text-stone-600 text-sm">
                      {t.detection.rekDesc2}
                    </p>
                  </div>
                </div>
              )}
          </motion.div>
        </section>
      </main>

      {/* Partners Section */}
      <section
        id="institutions"
        className="bg-lime-950 py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-12 relative z-10">
          <h3 className="text-white/80 text-sm font-bold uppercase tracking-widest text-center">
            {t.mitra.title}
          </h3>

          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-90">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col items-center gap-4 text-white hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-6xl">
                account_balance
              </span>
              <span className="font-semibold text-center">{t.mitra.m1}</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center gap-4 text-white hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-6xl">
                local_library
              </span>
              <span className="font-semibold text-center">{t.mitra.m2}</span>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="flex flex-col items-center gap-4 text-white hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-6xl">
                agriculture
              </span>
              <span className="font-semibold text-center">{t.mitra.m3}</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW EDUKASI SECTIONS BELOW MITRA */}
      {/* Pengenalan Section */}
      <section
        id="pengenalan"
        className="w-full bg-orange-50 py-24 px-6 md:px-16"
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex-1 flex flex-col gap-6"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-amber-800 font-serif leading-tight">
              {t.pengenalan.title1} <br className="hidden lg:block" />{" "}
              {t.pengenalan.title2}
            </h2>
            <p className="text-stone-700 text-lg leading-relaxed">
              {t.pengenalan.p1}
            </p>
            <p className="text-stone-700 leading-relaxed">{t.pengenalan.p2}</p>

            <div className="flex gap-8 mt-6">
              <div className="pl-4 border-l-4 border-amber-800 flex flex-col justify-center">
                <div className="text-4xl font-bold text-lime-950">15+</div>
                <div className="text-stone-600 font-medium mt-1">
                  {t.pengenalan.stat1}
                </div>
              </div>
              <div className="pl-4 border-l-4 border-amber-800 flex flex-col justify-center">
                <div className="text-4xl font-bold text-lime-950">24/7</div>
                <div className="text-stone-600 font-medium mt-1">
                  {t.pengenalan.stat2}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex-1 w-full h-[400px] lg:h-[600px] rounded-3xl overflow-hidden shadow-xl relative"
          >
            <img
              src="./belimbing-2.png"
              alt="Belimbing"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-amber-800/10 mix-blend-overlay" />
          </motion.div>
        </div>
      </section>

      {/* Budidaya Section */}
      <section id="budidaya" className="w-full bg-white py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 items-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-lime-950 font-serif">
              {t.budidaya.title}
            </h2>
            <p className="text-stone-700 text-lg max-w-2xl">
              {t.budidaya.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-stone-50 p-8 rounded-3xl border border-stone-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-8"
            >
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 bg-lime-100 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-lime-700">
                    verified
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-lime-950 font-serif">
                  {t.budidaya.c1Title}
                </h3>
                <p className="text-stone-700 leading-relaxed max-w-3xl">
                  {t.budidaya.c1Desc}
                </p>
              </div>
              <a href="mailto:wardhana15.aw@gmail.com" target="_blank">
                <button className="px-6 py-3 rounded-xl border-2 border-amber-800 text-amber-800 hover:bg-orange-50 font-semibold transition-colors shrink-0">
                  {t.budidaya.btnUnduh}
                </button>
              </a>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-orange-50 p-8 rounded-3xl border border-orange-100 flex flex-col gap-4 relative overflow-hidden"
              >
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm z-10">
                  <span className="material-symbols-outlined text-amber-800">
                    cleaning_services
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-lime-950 font-serif z-10">
                  {t.budidaya.c2Title}
                </h3>
                <p className="text-stone-700 z-10">{t.budidaya.c2Desc}</p>
                <div className="absolute top-0 left-0 w-full h-full opacity-10 flex flex-col pointer-events-none">
                  {/* Subtle background pattern */}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="bg-amber-800 p-8 rounded-3xl relative overflow-hidden flex flex-col gap-4"
              >
                <div className="absolute -top-10 left-1/2 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                <div className="w-12 h-12 bg-white/20 rounded-full backdrop-blur-sm flex items-center justify-center z-10">
                  <span className="material-symbols-outlined text-white">
                    thermostat
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-white font-serif z-10">
                  {t.budidaya.c3Title}
                </h3>
                <p className="text-white/90 z-10">{t.budidaya.c3Desc}</p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Penyebaran Section */}
      <section id="penyebaran" className="w-full bg-white py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 items-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-lime-950 font-serif">
              {t.penyebaran.title}
            </h2>
            <p className="text-stone-700 text-lg max-w-2xl">
              {t.penyebaran.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col gap-6"
            >
              <div className="p-6 bg-orange-50 rounded-2xl border border-amber-800/20 flex gap-4">
                <div className="w-12 h-12 bg-amber-800/10 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-amber-800">
                    location_on
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="text-lg font-bold text-lime-950 font-serif">
                    {t.penyebaran.c1Title}
                  </h4>
                  <p className="text-stone-700 text-sm leading-relaxed">
                    {t.penyebaran.c1Desc}
                  </p>
                </div>
              </div>

              <div className="p-6 bg-white rounded-2xl shadow-sm border border-stone-100 flex gap-4">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-stone-600">
                    moving
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="text-lg font-bold text-lime-950 font-serif">
                    {t.penyebaran.c2Title}
                  </h4>
                  <p className="text-stone-700 text-sm leading-relaxed">
                    {t.penyebaran.c2Desc}
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-full h-80 md:h-96 rounded-3xl overflow-hidden relative shadow-lg"
            >
              <img
                src="welahan.png"
                alt="Peta"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-end md:justify-center p-8">
                <h3 className="text-white text-2xl font-bold font-serif mb-2">
                  {t.penyebaran.mapTitle}
                </h3>
                <p className="text-white/90 text-sm max-w-sm">
                  {t.penyebaran.mapDesc}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pertanyaan Section */}
      <section
        id="pertanyaan"
        className="w-full bg-stone-50 py-24 px-6 md:px-16"
      >
        <div className="max-w-4xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 items-center">
            <h2 className="text-3xl md:text-4xl font-bold text-lime-950 font-serif">
              {t.faq.title}
            </h2>
            <p className="text-stone-700 text-lg">{t.faq.subtitle}</p>
          </div>

          <div className="flex flex-col gap-4">
            <details
              className="group bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden"
              open
            >
              <summary className="p-6 flex justify-between items-center cursor-pointer list-none font-bold text-amber-800 text-lg hover:bg-orange-50 transition-colors">
                {t.faq.q1}
                <span className="material-symbols-outlined text-amber-800 group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-6 pb-6 border-t border-stone-100 pt-4 text-stone-700 leading-relaxed">
                {t.faq.a1}
              </div>
            </details>

            <details className="group bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <summary className="p-6 flex justify-between items-center cursor-pointer list-none font-bold text-amber-800 text-lg hover:bg-orange-50 transition-colors">
                {t.faq.q2}
                <span className="material-symbols-outlined text-amber-800 group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-6 pb-6 border-t border-stone-100 pt-4 text-stone-700 leading-relaxed">
                {t.faq.a2}
              </div>
            </details>

            <details className="group bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <summary className="p-6 flex justify-between items-center cursor-pointer list-none font-bold text-amber-800 text-lg hover:bg-orange-50 transition-colors">
                {t.faq.q3}
                <span className="material-symbols-outlined text-amber-800 group-open:rotate-180 transition-transform">
                  expand_more
                </span>
              </summary>
              <div className="px-6 pb-6 border-t border-stone-100 pt-4 text-stone-700 leading-relaxed">
                {t.faq.a3}
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="w-full bg-amber-800 py-24 px-6 md:px-16 relative overflow-hidden flex justify-center text-center">
        <div className="absolute -top-40 -left-32 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 -right-20 w-96 h-96 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl flex flex-col items-center gap-8 relative z-10"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white font-serif leading-tight">
            {t.cta.title}
          </h2>
          <p className="text-white/90 text-lg leading-relaxed max-w-xl">
            {t.cta.desc}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <a href="mailto:wardhana15.aw@gmail.com" target="_blank">
              <button className="px-8 py-4 bg-white text-amber-800 rounded-xl font-bold shadow-lg hover:bg-stone-50 transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined">download</span>
                {t.cta.btn1}
              </button>
            </a>
            <a href="https://wa.me/+6285740580184" target="_blank">
              <button className="px-8 py-4 border-2 border-white text-white rounded-xl font-bold hover:bg-white/10 transition-colors flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
                {t.cta.btn2}
              </button>
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-lime-950 py-12 border-t-4 border-amber-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-3 text-center md:text-left">
            <div className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-6 h-6 bg-white/20 rounded-sm flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-sm"></div>
              </div>
              <span className="text-white text-2xl font-bold font-serif">
                {t.footer.title}
              </span>
            </div>
            <p className="text-white/40 text-sm font-serif">{t.footer.copy}</p>
          </div>

          <div className="flex flex-wrap justify-center md:justify-end gap-6 md:gap-8">
            <a
              href="#"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors"
            >
              {t.footer.l1}
            </a>
            <a
              href="#"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors"
            >
              {t.footer.l2}
            </a>
            <a
              href="#"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors"
            >
              {t.footer.l3}
            </a>
            <a
              href="#"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors"
            >
              {t.footer.l4}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
