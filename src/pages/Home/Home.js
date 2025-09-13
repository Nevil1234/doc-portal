import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import doctor from "./assets/doctor.png";
import clinic from "./assets/clinic.png";
import appointment from "./assets/appointment.png";
import analytics from "./assets/analytics.png";
import testimonial1 from "./assets/testimonial1.png";
import testimonial2 from "./assets/testimonial2.png";

const Home = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(".animate-on-scroll").forEach((element) => {
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="MedClic-container">
      <style>
        {`
          :root {
            --primary: #2563eb;
            --secondary: #1e40af;
            --accent: #3b82f6;
            --light: #f8fafc;
            --dark: #1e293b;
            --gradient: linear-gradient(135deg, #2563eb, #1e40af);
            --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          }

          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Poppins', sans-serif;
          }

          html {
            scroll-behavior: smooth;
          }

          body {
            background-color: var(--light);
            color: var(--dark);
            line-height: 1.6;
          }

          .button {
            padding: 1rem 2rem;
            border-radius: 50px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
          }

          .button-primary {
            background: var(--gradient);
            color: white;
            border: none;
            box-shadow: 0 4px 15px rgba(13, 50, 129, 0.3);
          }

          .button-secondary {
            background: white;
            color: var(--primary);
            border: 2px solid var(--primary);
          }

          .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(37, 99, 235, 0.3);
          }

          .nav-bar {
            position: fixed;
            top: 0;
            width: 100%;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            padding: 1rem 5%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: var(--shadow);
            z-index: 1000;
          }

          .nav-logo {
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--primary);
            display: flex;
            align-items: center;
            gap: 0.5rem;
          }

          .nav-logo::before {
            content: "⚕";
            font-size: 1.8rem;
          }

          .nav-links {
            display: flex;
            gap: 2rem;
            list-style: none;
          }

          .nav-link {
            color: var(--dark);
            text-decoration: none;
            font-weight: 500;
            padding: 0.5rem 1rem;
            border-radius: 8px;
            transition: all 0.3s ease;
          }

          .nav-link:hover,
          .nav-link.active {
            background: rgba(37, 99, 235, 0.1);
            color: var(--primary);
          }

          .hero-section {
            padding: 12rem 5% 6rem;
            display: grid;
            grid-template-columns: 1.2fr 1fr;
            gap: 4rem;
            align-items: center;
            min-height: 100vh;
          }
            .hero-buttons {
              display: flex;
              gap: 1rem; /* This adds 1rem of space between the buttons */
              align-items: center;
            }

          .hero-content h1 {
            font-size: 3.5rem;
            line-height: 1.2;
            margin-bottom: 1.5rem;
            color: var(--dark);
          }

          .hero-content p {
            font-size: 1.25rem;
            color: #64748b;
            margin-bottom: 2.5rem;
            max-width: 600px;
          }

          .hero-image {
            border-radius: 20px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            overflow: hidden;
            transform: rotate(3deg);
            transition: transform 0.3s ease;
          }

          .hero-image:hover {
            transform: rotate(0deg);
          }

          .features-section {
            padding: 6rem 5%;
            background: white;
          }

          .section-title {
            text-align: center;
            margin-bottom: 4rem;
          }

          .section-title h2 {
            font-size: 2.5rem;
            color: var(--dark);
            margin-bottom: 1rem;
          }

          .section-title p {
            color: #64748b;
            font-size: 1.1rem;
          }

          .features-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
          }

          .feature-card {
            padding: 2.5rem;
            border-radius: 20px;
            background: white;
            box-shadow: 0 10px 30px rgba(0,0,0,0.05);
            transition: transform 0.3s, box-shadow 0.3s;
            border: 1px solid #e2e8f0;
            text-align: center;
          }

          .feature-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.1);
          }

          .feature-icon {
            width: 60px;
            height: 60px;
            background: rgba(37, 99, 235, 0.1);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1.5rem;
          }

          .feature-icon img {
            width: 32px;
          }

          .stats-section {
            padding: 6rem 5%;
            background: var(--gradient);
            color: white;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 2rem;
          }

          .stat-item {
            text-align: center;
            padding: 2rem;
          }

          .stat-number {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
          }

          .stat-label {
            font-size: 1.1rem;
            opacity: 0.9;
          }

          .how-it-works {
            padding: 6rem 5%;
            background: var(--light);
          }

          .steps-container {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
            margin-top: 3rem;
          }

          .step-card {
            padding: 2rem;
            border-radius: 15px;
            background: white;
            text-align: center;
            box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
          }

          .step-number {
            width: 40px;
            height: 40px;
            background: var(--primary);
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem;
          }

          .security-section {
            padding: 6rem 5%;
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            align-items: center;
          }

          .security-content {
            max-width: 600px;
          }

          .security-list {
            list-style: none;
            margin-top: 1.5rem;
          }

          .security-list li {
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: rgba(37, 99, 235, 0.05);
            border-radius: 8px;
          }

          .security-badge {
            background: white;
            padding: 2rem;
            border-radius: 20px;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0,0,0,0.05);
          }

          .testimonials-section {
            padding: 6rem 5%;
            background: var(--gradient);
            color: white;
          }

          .testimonials-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin-top: 3rem;
          }

          .testimonial-card {
            background: rgba(255,255,255,0.1);
            padding: 2rem;
            border-radius: 20px;
            backdrop-filter: blur(10px);
          }

          .testimonial-header {
            display: flex;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1.5rem;
          }

          .testimonial-avatar {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            object-fit: cover;
          }

          .cta-section {
            padding: 6rem 5%;
            text-align: center;
          }

          .cta-content {
            max-width: 800px;
            margin: 0 auto;
            padding: 4rem;
            background: var(--gradient);
            border-radius: 30px;
            color: white;
          }

          .footer {
            padding: 4rem 5%;
            background: var(--dark);
            color: white;
          }

          .footer-content {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 3rem;
          }

          .footer-section h4 {
            margin-bottom: 1.5rem;
          }

          .footer-links {
            list-style: none;
          }

          .footer-links li {
            margin-bottom: 0.8rem;
          }

          .footer-links a {
            color: #94a3b8;
            text-decoration: none;
            transition: color 0.3s;
          }

          .footer-links a:hover {
            color: var(--accent);
          }

          @media (max-width: 768px) {
            .hero-section {
              grid-template-columns: 1fr;
              padding: 8rem 5% 4rem;
            }

            .hero-content h1 {
              font-size: 2.5rem;
            }

            .security-section {
              grid-template-columns: 1fr;
            }

            .stats-section {
              grid-template-columns: 1fr;
            }

            .steps-container {
              grid-template-columns: 1fr;
            }
          }

          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .animate-on-scroll {
            opacity: 0;
            animation-fill-mode: forwards;
          }

          .visible {
            animation: fadeInUp 0.6s ease-out forwards;
          }

          .buttons {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            justify-content: center;
          }
        `}
      </style>

      <nav className="nav-bar">
        <div className="nav-logo">MedClic</div>
        <ul className="nav-links">
          <li><a href="#hero" className="nav-link">Home</a></li>
          <li><a href="#features" className="nav-link">Features</a></li>
          <li><a href="#stats" className="nav-link">Stats</a></li>
          <li><a href="#process" className="nav-link">Process</a></li>
          <li><a href="#testimonials" className="nav-link">Testimonials</a></li>
        </ul>
      </nav>

      <section className="hero-section animate-on-scroll" id="hero">
        <div className="hero-content">
          <h1>Transform Healthcare Delivery with Intelligent Scheduling</h1>
          <p>
            Optimize patient care, reduce administrative burden, and enhance 
            operational efficiency with our AI-powered healthcare management platform.
          </p>
          <div className="hero-buttons">
            <button 
              className="button button-primary"
              onClick={() => navigate("/clinic-registration")}
            >
              Start Free Trial
            </button>
            <button 
              className="button button-secondary"
              onClick={() => navigate("/Login")}
            >
              Login
            </button>
          </div>
        </div>
        <div className="hero-image">
          <img src={doctor} alt="Medical professional" style={{ width: '100%', height: 'auto' }} />
        </div>
      </section>

      <section className="features-section animate-on-scroll" id="features">
        <div className="section-title">
          <h2>Comprehensive Practice Management</h2>
          <p>Everything you need to modernize your healthcare operations</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <img src={clinic} alt="Clinic management" />
            </div>
            <h3>Unified Clinic Management</h3>
            <p>Centralized control for multiple locations with real-time synchronization</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <img src={appointment} alt="Appointment" />
            </div>
            <h3>Smart Scheduling</h3>
            <p>AI-driven appointment optimization with automated reminders</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">
              <img src={analytics} alt="Analytics" />
            </div>
            <h3>Advanced Analytics</h3>
            <p>Real-time performance dashboards and predictive insights</p>
          </div>
        </div>
      </section>

      <section className="stats-section animate-on-scroll" id="stats">
        <div className="stat-item">
          <div className="stat-number">1500+</div>
          <div className="stat-label">Healthcare Providers</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">98%</div>
          <div className="stat-label">Patient Satisfaction</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">4.9/5</div>
          <div className="stat-label">Average Rating</div>
        </div>
        <div className="stat-item">
          <div className="stat-number">40%</div>
          <div className="stat-label">Efficiency Gain</div>
        </div>
      </section>

      <section className="how-it-works animate-on-scroll" id="process">
        <div className="section-title">
          <h2>Simple Implementation Process</h2>
          <p>Get started in three easy steps</p>
        </div>
        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Schedule Consultation</h3>
            <p>Book a free session with our experts</p>
          </div>
          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Custom Setup</h3>
            <p>We tailor the system to your needs</p>
          </div>
          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Go Live</h3>
            <p>Launch your optimized scheduling system</p>
          </div>
        </div>
      </section>

      <section className="testimonials-section animate-on-scroll" id="testimonials">
        <div className="section-title">
          <h2>Trusted by Healthcare Professionals</h2>
          <p>Don't just take our word for it</p>
        </div>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <div className="testimonial-header">
              <img src={testimonial1} className="testimonial-avatar" alt="Dr. Sarah" />
              <div>
                <h4>Dr. Sapna Chaudhary</h4>
                <p>Doctor with clinic in Anand, Gujarat</p>
              </div>
            </div>
            <p>"MedClic revolutionized our patient flow and reduced administrative work by 40%. A must-have for modern practices."</p>
          </div>
          <div className="testimonial-card">
            <div className="testimonial-header">
              <img src={testimonial2} className="testimonial-avatar" alt="Dr. Michael" />
              <div>
                <h4>Dr. Michael Parmar</h4>
                <p>Doctor with Clinic in Vadodara, Gujarat </p>
              </div>
            </div>
            <p>"The analytics dashboard alone has helped us improve patient wait times by 30%. Incredible platform with top-notch support."</p>
          </div>
        </div>
      </section>

      <section className="cta-section animate-on-scroll">
        <div className="cta-content">
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Ready to Revolutionize Your Practice?</h2>
          <p style={{ marginBottom: '2rem' }}>Join thousands of healthcare providers already transforming their operations</p>
          <div className="buttons">
            <button
              className="button button-primary"
              onClick={() => navigate("/clinic-registration")}
            >
              Get Started
            </button>
          </div>
        </div>
      </section>

      <footer className="footer" id="contact">
        <div className="footer-content">
          <div className="footer-section">
            <h4>MedClic</h4>
            <p>Empowering healthcare providers with intelligent scheduling solutions since 2020.</p>
          </div>
            
          <div className="footer-section">
            <h4>Company</h4>
            <ul className="footer-links">
              <li><a href="#about">About Us</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <ul className="footer-links">
              <li>📞 +91 12345-45678</li>
              <li>📧 support@MedClic.com</li>
              <li>📍 Vallabh VidhyaNagar, Anand, Gujarat - 388120 </li>
            </ul>
          </div>
        </div>
        <div style={{ marginTop: '3rem', textAlign: 'center', color: '#94a3b8' }}>
          © 2025 MedClic. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;