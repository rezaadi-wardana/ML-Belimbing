<div align="center">

# 🌟 BelimbingJingga AI

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-%23FF6F00.svg?style=for-the-badge&logo=TensorFlow&logoColor=white)

**BelimbingJingga AI** is a modern, AI-powered web application designed to detect and diagnose diseases in orange starfruit (*Belimbing Jingga*). By leveraging a Machine Learning model directly in the browser via TensorFlow.js, farmers and agricultural enthusiasts can quickly identify pests and fungal infections, ensuring better crop health and yield.

🚀 **[Live Demo](https://belimbingjingga.amplop.site/)** • 📖 **[Documentation](#-features)**

</div>

---

## ✨ Features

- **🤖 AI Disease Detection**: Upload an image of a starfruit or leaf, and our advanced ML model will instantly classify it into one of four categories:
  - 🟢 **Healthy Fruits** (Aman)
  - 🔴 **Anthracnose Disease** (Antraknosa / Bercak Jamur)
  - 🔴 **Bed Bugs Disease** (Serangan Kutu Busuk)
  - 🟠 **Fruit Borer Disease** (Penggerek Buah)
- **⚡ In-Browser Inference**: The model runs entirely in your browser using TensorFlow.js, ensuring fast predictions and complete data privacy (no photos are uploaded to a server).
- **🌐 Bilingual Support**: Seamlessly toggle between **Indonesian** and **English** for wider accessibility.
- **📱 Responsive & Beautiful UI**: A highly polished, mobile-friendly interface built with React, Tailwind CSS, and Framer Motion.
- **📚 Educational Hub**: Learn about the heritage, cultivation, and distribution of *Belimbing Jingga* directly within the app.

---

## 🛠️ Technology Stack

- **Frontend Framework**: [React 19](https://react.dev/) powered by [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/) for smooth animations
- **Machine Learning**: [@tensorflow/tfjs](https://www.tensorflow.org/js) for edge AI inference
- **Deployment**: Configured for fast deployment on modern hosting platforms

---

## 🚀 Running Locally

Follow these steps to run the project on your local machine:

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ml-belimbing.git
   cd ml-belimbing
   ```

2. **Install dependencies**
   Make sure you have Node.js installed, then run:
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in Browser**
   Navigate to `http://localhost:5173` to view the application.

---

## 🧠 About the Machine Learning Model

The application utilizes a custom-trained Convolutional Neural Network (CNN) that has been optimized and converted to a **TensorFlow.js GraphModel** format (`model.json`). 

- The model expects grayscale images resized to `150x150` pixels.
- It returns confidence scores for the 4 trained classes, and the application instantly highlights the most probable diagnosis along with actionable recommendations.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page if you want to contribute.

---

<div align="center">
  <i>Built with ❤️ for Indonesian Agriculture</i>
</div>
