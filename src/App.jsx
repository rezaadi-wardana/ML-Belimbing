import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import * as tf from '@tensorflow/tfjs';

function App() {
  const [isHovered, setIsHovered] = useState(false);
  const [activeTab, setActiveTab] = useState('sejarah');
  const [activeSection, setActiveSection] = useState('home');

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
    "Carambola Healthy Fruits"
  ];

  const INDONESIAN_LABELS = {
    "Carambola Anthracnose Disease": {
      name: "Antraknosa (Bercak Jamur)",
      desc: "Terdapat lesi coklat kemerahan pada buah/daun yang menandakan infeksi awal jamur Colletotrichum. Segera lakukan tindakan pencegahan.",
      status: "Perlu Perhatian",
      color: "red"
    },
    "Carambola Bed Bugs Disease": {
      name: "Serangan Kutu Busuk (Bed Bugs)",
      desc: "Ditemukan tanda-tanda kerusakan akibat hama kutu yang menghisap cairan tanaman. Dapat menyebabkan pertumbuhan terhambat.",
      status: "Perlu Perhatian",
      color: "red"
    },
    "Carambola Fruit Borer Disease": {
      name: "Penggerek Buah (Fruit Borer)",
      desc: "Terdapat lubang bekas gigitan atau jalan masuk larva hama penggerek. Buah yang terserang biasanya akan membusuk dan gugur.",
      status: "Bahaya",
      color: "orange"
    },
    "Carambola Healthy Fruits": {
      name: "Buah Belimbing Sehat",
      desc: "Tidak terdeteksi adanya penyakit atau hama pada gambar. Pertahankan kondisi perawatan saat ini.",
      status: "Aman",
      color: "lime"
    }
  };

  useEffect(() => {
    async function loadModel() {
      try {
        console.log("Loading model...");
        // The model is a GraphModel (converted SavedModel), so we use loadGraphModel
        const loadedModel = await tf.loadGraphModel('/model/model.json');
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
      const sections = ['home', 'edukasi', 'detection', 'institutions', 'pengenalan', 'budidaya', 'penyebaran', 'pertanyaan'];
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

    window.addEventListener('scroll', handleScroll);
    // Call once initially to set correct state
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Silakan unggah file gambar (JPG/PNG).');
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
      const tensor = tf.browser.fromPixels(imageRef.current, 1)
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
        details: INDONESIAN_LABELS[className]
      });

      // Cleanup tensor to prevent memory leaks
      tensor.dispose();
    } catch (error) {
      console.error("Prediction error:", error);
      alert("Terjadi kesalahan saat memproses gambar.");
    } finally {
      setIsPredicting(false);
    }
  };

  // Animation variants
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const tabContent = {
    sejarah: {
      title: "Sejarah",
      content: "Belimbing Jingga telah dibudidayakan di Jepara secara turun-temurun sejak era kerajaan. Kondisi tanah di sekitar pegunungan Muria memberikan nutrisi spesifik yang membuat warnanya jingga merona secara alami dan membedakannya dari belimbing daerah lain."
    },
    manfaat: {
      title: "Manfaat Kesehatan",
      content: "Kaya akan Vitamin C dan antioksidan alami, belimbing jingga sangat baik untuk imunitas tubuh. Buah ini juga mengandung serat tinggi yang membantu pencernaan, serta rendah kalori sehingga cocok untuk diet sehat harian."
    },
    potensi: {
      title: "Potensi & Khas",
      content: "Dengan warna kuning kejinggaan yang mencolok, ukuran jumbo, dan rasa manis renyah tanpa sepat, buah ini menjadi komoditas premium. Potensi ekspornya terus meningkat, menjadikannya pilar ekonomi agro andalan para petani Jepara."
    },
    penyakit: {
      title: "Ancaman Penyakit",
      content: "Varietas ini cukup rentan terhadap beberapa penyakit iklim tropis, seperti Bercak Daun (Cercospora), Lalat Buah, dan Jamur Jelaga. Deteksi dini sangat krusial untuk mencegah kerugian panen besar-besaran."
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* <div className="w-6 h-6 bg-lime-900 rounded-sm"></div> */}
            <img src="./logo.png" alt="" className="w-12 h-12" />
            <span className="text-lime-950 text-xl md:text-2xl font-bold font-serif">BelimbingJingga AI</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#home" className={`font-semibold pb-1 transition-colors ${activeSection === 'home' ? 'text-lime-950 border-b-2 border-lime-950' : 'text-stone-600 hover:text-lime-950 border-b-2 border-transparent'}`}>Home</a>
            <div className="relative group">
              <a href="#edukasi" className={`font-semibold pb-1 transition-colors flex items-center gap-1 ${['edukasi', 'pengenalan', 'budidaya', 'penyebaran', 'pertanyaan'].includes(activeSection) ? 'text-lime-950 border-b-2 border-lime-950' : 'text-stone-600 hover:text-lime-950 border-b-2 border-transparent'}`}>
                Edukasi <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </a>
              <div className="absolute left-0 top-full pt-4 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                <div className="bg-white rounded-xl shadow-xl border border-stone-200 flex flex-col overflow-hidden">
                  <a href="#pengenalan" className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors border-b border-stone-100">Pengenalan</a>
                  <a href="#budidaya" className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors border-b border-stone-100">Budidaya</a>
                  <a href="#penyebaran" className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors border-b border-stone-100">Penyebaran</a>
                  <a href="#pertanyaan" className="px-4 py-3 hover:bg-orange-50 text-stone-700 hover:text-amber-800 font-medium transition-colors">Pertanyaan</a>
                </div>
              </div>
            </div>
            <a href="#detection" className={`font-semibold pb-1 transition-colors ${activeSection === 'detection' ? 'text-lime-950 border-b-2 border-lime-950' : 'text-stone-600 hover:text-lime-950 border-b-2 border-transparent'}`}>Deteksi ML</a>
            <a href="#institutions" className={`font-semibold pb-1 transition-colors ${activeSection === 'institutions' ? 'text-lime-950 border-b-2 border-lime-950' : 'text-stone-600 hover:text-lime-950 border-b-2 border-transparent'}`}>Mitra</a>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:block text-sm font-semibold text-stone-600">EN/ID</span>
            <a href="#detection" className="bg-amber-800 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-md">
              Mulai Deteksi
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative w-full h-[80vh] min-h-[100vh]  flex items-center justify-center overflow-hidden pt-20">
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
            className="text-4xl md:text-5xl lg:text-7xl font-bold text-white font-serif leading-tight mb-6"
            variants={fadeIn}
          >
            Deteksi Penyakit <br className="hidden md:block" /> Belimbing Jingga Jepara
          </motion.h1>
          <motion.p 
            className="text-lg md:text-xl text-gray-200 font-serif max-w-2xl mx-auto leading-relaxed mb-10"
            variants={fadeIn}
          >
            Membantu petani dan peneliti menjaga kualitas ikon buah daerah melalui teknologi analisis citra kecerdasan buatan yang presisi dan cepat.
          </motion.p>
          <motion.div variants={fadeIn} className="flex justify-center gap-4">
            <a href="#detection" className="bg-amber-800 hover:bg-amber-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg hover:shadow-amber-800/50">
              Coba Simulasi ML
            </a>
            <a href="#edukasi" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all">
              Pelajari Potensi
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-20 flex flex-col gap-24">
        
        {/* Heritage / Edukasi Section */}
        <section id="edukasi" className="flex flex-col gap-12">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="text-amber-800 text-sm font-bold uppercase tracking-widest mb-2 block">Warisan Agrikultur Jepara</span>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 font-serif leading-tight">Mengenal Belimbing Jingga</h2>
            <p className="mt-4 text-stone-600 font-serif text-lg">Eksplorasi mendalam mengenai asal-usul, manfaat gizi, hingga ancaman yang dihadapi oleh komoditas premium kebanggaan kota ukir.</p>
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
                {Object.keys(tabContent).map((key) => (
                  <button 
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${activeTab === key ? 'bg-lime-950 text-white shadow-md' : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'}`}
                  >
                    {tabContent[key].title}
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
                  <h3 className="text-2xl font-bold text-zinc-900 font-serif mb-4">{tabContent[activeTab].title}</h3>
                  <p className="text-stone-600 leading-relaxed font-serif text-lg">
                    {tabContent[activeTab].content}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="w-full h-px bg-stone-200/60 my-4"></div>

        {/* Detection Section */}
        <section id="detection" className="grid grid-cols-1 lg:grid-cols-2 gap-12">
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
                  <span className="text-amber-800 text-sm font-bold uppercase tracking-widest mb-1 block">Machine Learning Core</span>
                  <h2 className="text-3xl font-semibold text-lime-950 font-serif mb-2">Analisis Cerdas</h2>
                </div>
                {isModelLoading ? (
                  <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full animate-pulse">Loading Model...</span>
                ) : (
                  <span className="bg-lime-100 text-lime-800 text-xs px-2 py-1 rounded-full">Model Ready</span>
                )}
              </div>
              <p className="text-stone-600 font-serif mt-2">Unggah foto daun atau buah belimbing untuk mendeteksi potensi penyakit secara instan.</p>
            </div>
            
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageUpload}
            />

            <div 
              className={`flex-grow border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 transition-all duration-300 ${isHovered ? 'border-amber-600 bg-amber-50/50' : 'border-amber-800/30 bg-gray-50'}`}
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              onDragOver={(e) => { e.preventDefault(); setIsHovered(true); }}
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
                      className="bg-white text-stone-700 border border-stone-300 px-6 py-2.5 rounded-xl font-semibold transition-colors shadow-sm text-sm"
                    >
                      Ganti Foto
                    </button>
                    <button 
                      onClick={predictImage}
                      disabled={isPredicting || isModelLoading}
                      className="bg-lime-950 hover:bg-lime-900 disabled:bg-stone-400 text-white px-8 py-2.5 rounded-xl font-semibold transition-colors shadow-sm flex items-center gap-2"
                    >
                      {isPredicting ? (
                        <>
                          <span className="material-symbols-outlined animate-spin text-lg">sync</span>
                          Menganalisis...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-lg">search</span>
                          Mulai Analisis
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-20 h-20 bg-orange-500/10 rounded-2xl flex items-center justify-center mb-6">
                    <span className="material-symbols-outlined text-amber-800 text-5xl">upload_file</span>
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900 mb-2">Tarik & Lepas Foto di Sini</h3>
                  <p className="text-stone-500 text-sm mb-8 text-center">Mendukung format JPG, PNG (Max 5MB)<br/>Usahakan foto fokus pada objek buah/daun.</p>
                  
                  <button 
                    onClick={() => fileInputRef.current.click()}
                    className="bg-amber-800 hover:bg-amber-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors shadow-sm flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-lg">image</span>
                    Pilih Gambar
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
                <span className="text-lime-950 text-sm font-bold uppercase tracking-wider">Hasil Prediksi Model</span>
                <div className="flex items-center gap-2">
                  {predictionResult ? (
                    <>
                      <span className="text-xs font-semibold text-lime-800">Status: Selesai</span>
                      <div className="w-3 h-3 rounded-full bg-lime-600"></div>
                    </>
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-stone-500">Menunggu Input</span>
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
                        <h3 className="text-2xl font-bold text-zinc-900 font-serif mb-3 leading-tight">{predictionResult.details.name}</h3>
                        <div className={`inline-flex items-center gap-2 bg-${predictionResult.details.color}-100 px-3 py-1.5 rounded-full border border-${predictionResult.details.color}-200`}>
                          <div className={`w-2 h-2 rounded-full bg-${predictionResult.details.color}-600`}></div>
                          <span className={`text-${predictionResult.details.color}-800 text-xs font-bold uppercase tracking-wide`}>{predictionResult.details.status}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-4xl md:text-5xl font-bold text-lime-950 font-serif">{predictionResult.confidence}%</div>
                        <div className="text-stone-500 text-sm font-medium mt-1 uppercase tracking-wider">Tingkat Kepercayaan</div>
                      </div>
                    </div>
                    
                    <div className="bg-zinc-50 p-5 rounded-xl border border-zinc-100">
                      <p className="text-stone-700 leading-relaxed font-serif">
                        {predictionResult.details.desc}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-stone-400 h-full py-12">
                    <span className="material-symbols-outlined text-6xl mb-4 opacity-50">analytics</span>
                    <p className="font-serif text-lg">Hasil analisis akan muncul di sini setelah Anda mengunggah dan memproses gambar.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recommendations (only show if it's a disease, otherwise general maintenance) */}
            {predictionResult && predictionResult.details.status !== "Aman" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in duration-700">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col gap-3 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-amber-800">cleaning_services</span>
                  </div>
                  <h4 className="font-bold text-zinc-900">Sanitasi Kebun</h4>
                  <p className="text-stone-600 text-sm">Pembersihan daun kering, buah busuk, dan gulma secara rutin untuk memutus siklus hama.</p>
                </div>
                
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200/60 flex flex-col gap-3 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-lime-900/10 rounded-xl flex items-center justify-center mb-2">
                    <span className="material-symbols-outlined text-lime-900">vaccines</span>
                  </div>
                  <h4 className="font-bold text-zinc-900">Penanganan Khusus</h4>
                  <p className="text-stone-600 text-sm">Aplikasi pestisida/fungisida nabati secara berkala. Bungkus buah sejak dini untuk mencegah penggerek.</p>
                </div>
              </div>
            )}
          </motion.div>
        </section>

      </main>

      {/* Partners Section */}
      <section id="institutions" className="bg-amber-800 py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center gap-12 relative z-10">
          <h3 className="text-white/80 text-sm font-bold uppercase tracking-widest text-center">Didukung Oleh Mitra Institusional</h3>
          
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-90">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col items-center gap-4 text-white hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-6xl">account_balance</span>
              <span className="font-semibold text-center">Pemerintah Kab.<br/>Jepara</span>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center gap-4 text-white hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-6xl">local_library</span>
              <span className="font-semibold text-center">Perpustakaan<br/>RA Kartini</span>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="flex flex-col items-center gap-4 text-white hover:opacity-100 transition-opacity"
            >
              <span className="material-symbols-outlined text-6xl">agriculture</span>
              <span className="font-semibold text-center">Gapoktan<br/>Sumber Makmur</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW EDUKASI SECTIONS BELOW MITRA */}
      {/* Pengenalan Section */}
      <section id="pengenalan" className="w-full bg-orange-50 py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex-1 flex flex-col gap-6"
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-amber-800 font-serif leading-tight">
              Mengenal Belimbing <br className="hidden lg:block"/> Jingga
            </h2>
            <p className="text-stone-700 text-lg leading-relaxed">
              Ikon kebanggaan Kabupaten Jepara. Belimbing Jingga dikenal dengan warna kulitnya yang cerah merona saat matang, tekstur daging buah yang sangat renyah, dan perpaduan rasa manis segar yang premium.
            </p>
            <p className="text-stone-700 leading-relaxed">
              Menjaga kualitas panen bukan hanya tentang nilai ekonomi, tetapi juga merawat warisan botani lokal. Sistem AI ini hadir untuk memastikan setiap pohon dapat tumbuh optimal tanpa ancaman penyakit yang tak terdeteksi.
            </p>
            
            <div className="flex gap-8 mt-6">
              <div className="pl-4 border-l-4 border-orange-500 flex flex-col justify-center">
                <div className="text-4xl font-bold text-zinc-900">15+</div>
                <div className="text-stone-600 font-medium mt-1">Jenis Penyakit Dikenali</div>
              </div>
              <div className="pl-4 border-l-4 border-orange-500 flex flex-col justify-center">
                <div className="text-4xl font-bold text-zinc-900">24/7</div>
                <div className="text-stone-600 font-medium mt-1">Pemantauan Mandiri</div>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex-1 w-full h-[400px] lg:h-[600px] rounded-3xl overflow-hidden shadow-xl relative"
          >
            <img src="https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?q=80&w=800&auto=format&fit=crop" alt="Belimbing" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-amber-800/10 mix-blend-overlay" />
          </motion.div>
        </div>
      </section>

      {/* Budidaya Section */}
      <section id="budidaya" className="w-full bg-white py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 items-center">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 font-serif">Panduan Budidaya Proaktif</h2>
            <p className="text-stone-700 text-lg max-w-2xl">Langkah preventif lebih baik dari kuratif. Ikuti praktik cerdas merawat kebun.</p>
          </div>
          
          <div className="flex flex-col gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-stone-50 p-8 rounded-3xl border border-stone-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-8"
            >
              <div className="flex flex-col gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-green-700">verified</span>
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 font-serif">Menjaga Kualitas Premium</h3>
                <p className="text-stone-700 leading-relaxed max-w-3xl">Pembungkusan buah sejak dini melindungi dari lalat buah (Bactrocera sp.) dan menjaga mulusnya kulit jingga.</p>
              </div>
              <button className="px-6 py-3 rounded-full border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-semibold transition-colors shrink-0">
                Unduh Kalender Tanam
              </button>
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
                  <span className="material-symbols-outlined text-orange-500">cleaning_services</span>
                </div>
                <h3 className="text-2xl font-bold text-zinc-900 font-serif z-10">Sanitasi Kebun</h3>
                <p className="text-stone-700 z-10">Jaga kebersihan area tajuk bawah dari buah busuk dan daun gugur penular patogen.</p>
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
                  <span className="material-symbols-outlined text-white">thermostat</span>
                </div>
                <h3 className="text-2xl font-bold text-white font-serif z-10">Siklus Musiman</h3>
                <p className="text-white/90 z-10">Waspadai embun tepung saat kemarau dan bercak daun saat musim hujan.</p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Penyebaran Section */}
      <section id="penyebaran" className="w-full bg-white py-24 px-6 md:px-16">
        <div className="max-w-7xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 items-center">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 font-serif">Wilayah Sebaran Belimbing Jingga</h2>
            <p className="text-stone-700 text-lg max-w-2xl">Mengenal pusat budidaya belimbing premium di Kabupaten Jepara.</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col gap-6"
            >
              <div className="p-6 bg-orange-50 rounded-2xl border border-orange-500/20 flex gap-4">
                <div className="w-12 h-12 bg-orange-500/10 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-orange-500">location_on</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="text-lg font-bold text-zinc-900 font-serif">Welahan & Sekitarnya</h4>
                  <p className="text-stone-700 text-sm leading-relaxed">Kondisi tanah aluvial yang subur di daerah ini memberikan nutrisi optimal untuk pertumbuhan buah belimbing dengan cita rasa manis khas.</p>
                </div>
              </div>
              
              <div className="p-6 bg-white rounded-2xl shadow-sm border border-stone-100 flex gap-4">
                <div className="w-12 h-12 bg-stone-100 rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-stone-600">moving</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h4 className="text-lg font-bold text-zinc-900 font-serif">Area Ekspansi Potensial</h4>
                  <p className="text-stone-700 text-sm leading-relaxed">Beberapa kecamatan sekitar mulai mengembangkan area tanam baru dengan panduan praktik pertanian cerdas berbantuan AI.</p>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-full h-80 md:h-96 rounded-3xl overflow-hidden relative shadow-lg"
            >
              <img src="https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1000&auto=format&fit=crop" alt="Peta" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/80 via-black/40 to-transparent flex flex-col justify-end md:justify-center p-8">
                <h3 className="text-white text-2xl font-bold font-serif mb-2">Kecamatan Welahan</h3>
                <p className="text-white/90 text-sm max-w-sm">Sentra utama penghasil Belimbing Jingga berkualitas ekspor di Jepara.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pertanyaan Section */}
      <section id="pertanyaan" className="w-full bg-stone-50 py-24 px-6 md:px-16">
        <div className="max-w-4xl mx-auto flex flex-col gap-16">
          <div className="text-center flex flex-col gap-4 items-center">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 font-serif">Tanya Jawab (FAQ)</h2>
            <p className="text-stone-700 text-lg">Informasi seputar penggunaan sistem Belimbing AI.</p>
          </div>
          
          <div className="flex flex-col gap-4">
            <details className="group bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden" open>
              <summary className="p-6 flex justify-between items-center cursor-pointer list-none font-bold text-zinc-900 text-lg">
                Bagaimana cara kerja AI dalam mendeteksi penyakit?
                <span className="material-symbols-outlined text-orange-500 group-open:rotate-180 transition-transform">expand_more</span>
              </summary>
              <div className="px-6 pb-6 border-t border-stone-100 pt-4 text-stone-700 leading-relaxed">
                Sistem kami menggunakan model Machine Learning yang telah dilatih dengan ribuan sampel gambar daun dan buah belimbing. AI menganalisis pola visual seperti bercak, perubahan warna, dan tekstur untuk mencocokkannya dengan database penyakit secara real-time.
              </div>
            </details>
            
            <details className="group bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <summary className="p-6 flex justify-between items-center cursor-pointer list-none font-bold text-zinc-900 text-lg">
                Bagaimana cara mengambil foto yang baik untuk deteksi?
                <span className="material-symbols-outlined text-orange-500 group-open:rotate-180 transition-transform">expand_more</span>
              </summary>
              <div className="px-6 pb-6 border-t border-stone-100 pt-4 text-stone-700 leading-relaxed">
                Pastikan foto diambil dalam kondisi cahaya yang cukup terang (sebaiknya siang hari). Fokuskan kamera pada bagian daun atau buah yang menunjukkan gejala penyakit, dan hindari objek yang buram atau tertutup bayangan tebal.
              </div>
            </details>

            <details className="group bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <summary className="p-6 flex justify-between items-center cursor-pointer list-none font-bold text-zinc-900 text-lg">
                Bagaimana cara menghubungi Penyuluh Pertanian (PPL)?
                <span className="material-symbols-outlined text-orange-500 group-open:rotate-180 transition-transform">expand_more</span>
              </summary>
              <div className="px-6 pb-6 border-t border-stone-100 pt-4 text-stone-700 leading-relaxed">
                Anda dapat menghubungi Penyuluh Pertanian Lapangan (PPL) setempat melalui Balai Penyuluhan Pertanian kecamatan atau melalui kontak mitra lembaga yang tertera di website ini.
              </div>
            </details>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="w-full bg-orange-500 py-24 px-6 md:px-16 relative overflow-hidden flex justify-center text-center">
        <div className="absolute -top-40 -left-32 w-96 h-96 bg-white/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 -right-20 w-96 h-96 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl flex flex-col items-center gap-8 relative z-10"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white font-serif leading-tight">Siap Meningkatkan Hasil Panen Anda?</h2>
          <p className="text-white/90 text-lg leading-relaxed max-w-xl">Bergabunglah dengan ratusan petani lainnya yang telah memanfaatkan teknologi AI untuk menjaga kualitas Belimbing Jingga Jepara.</p>
          
          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <button className="px-8 py-4 bg-white text-orange-600 rounded-full font-bold shadow-lg hover:bg-stone-50 transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined">download</span>
              Unduh Panduan Budidaya
            </button>
            <button className="px-8 py-4 border-2 border-white text-white rounded-full font-bold hover:bg-white/10 transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined">group</span>
              Gabung Grup Petani
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-orange-950 py-12 border-t-4 border-amber-600">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-3 text-center md:text-left">
            <div className="flex items-center gap-3 justify-center md:justify-start">
              <div className="w-6 h-6 bg-white/20 rounded-sm flex items-center justify-center">
                <div className="w-3 h-3 bg-white rounded-sm"></div>
              </div>
              <span className="text-white text-2xl font-bold font-serif">BelimbingJingga</span>
            </div>
            <p className="text-white/40 text-sm font-serif">
              © 2026 Belimbing Jingga Jepara - Smart Agriculture ML Initiative
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-end gap-6 md:gap-8">
            <a href="#" className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors">Pemerintah Kab. Jepara</a>
            <a href="#" className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors">Perpustakaan RA Kartini</a>
            <a href="#" className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors">Gapoktan</a>
            <a href="#" className="text-white/40 hover:text-white/80 text-sm font-medium transition-colors">Kebijakan Privasi</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
