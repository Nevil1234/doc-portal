import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  // Live queue ticket — the signature. Numbers tick down so the hero feels alive.
  const [pos, setPos] = useState(3);
  const [eta, setEta] = useState(30);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".animate-on-scroll").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setPos((p) => (p <= 1 ? 3 : p - 1));
      setEta((e) => (e <= 12 ? 30 : e - 9));
    }, 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="mc-home">
      <style>{css}</style>

      <nav className="mc-nav">
        <div className="mc-logo">
          <span className="mc-logo-mark" aria-hidden="true" />
          MedClic
        </div>
        <ul className="mc-nav-links">
          <li><a href="#how" className="mc-nav-link">How it works</a></li>
          <li><a href="#features" className="mc-nav-link">Features</a></li>
          <li><a href="#trust" className="mc-nav-link">Trust</a></li>
        </ul>
        <div className="mc-nav-actions">
          <button className="mc-btn mc-btn-ghost" onClick={() => navigate("/Login")}>Log in</button>
          <button className="mc-btn mc-btn-primary" onClick={() => navigate("/clinic-registration")}>
            Register your clinic
          </button>
        </div>
      </nav>

      {/* HERO — the live queue ticket is the thesis */}
      <header className="mc-hero" id="hero">
        <div className="mc-hero-copy animate-on-scroll">
          <span className="mc-eyebrow">Real-time clinic queues</span>
          <h1>
            Know exactly when<br />it's <span className="mc-underline">your turn</span>.
          </h1>
          <p>
            MedClic replaces the crowded waiting room with a live queue. Patients see their
            position and wait time update as the doctor works — no calls, no guessing.
          </p>
          <div className="mc-hero-actions">
            <button className="mc-btn mc-btn-primary mc-btn-lg" onClick={() => navigate("/clinic-registration")}>
              Register your clinic
            </button>
            <button className="mc-btn mc-btn-ghost mc-btn-lg" onClick={() => navigate("/Login")}>
              I have an account
            </button>
          </div>
        </div>

        <aside className="mc-hero-ticket animate-on-scroll" aria-label="Live queue preview">
          <div className="mc-ticket">
            <div className="mc-ticket-top">
              <div className="mc-ticket-clinic">
                <span className="mc-ticket-avatar">SC</span>
                <div>
                  <strong>Dr. Sapna Chaudhary</strong>
                  <span>Skyline Family Clinic · Anand</span>
                </div>
              </div>
              <span className="mc-live"><span className="mc-live-dot" />LIVE</span>
            </div>

            <div className="mc-ticket-body">
              <div className="mc-ticket-metric">
                <span className="mc-ticket-label">Your position</span>
                <span className="mc-ticket-pos">#{pos}</span>
              </div>
              <div className="mc-ticket-metric">
                <span className="mc-ticket-label">Est. wait</span>
                <span className="mc-ticket-eta">~{eta}<small>min</small></span>
              </div>
            </div>

            <div className="mc-ticket-track">
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={`mc-tick ${i < 5 - pos ? "done" : ""} ${i === 5 - pos ? "now" : ""}`} />
              ))}
            </div>
            <p className="mc-ticket-foot">Now serving <b>#{3 - pos + 1 > 0 ? 15 - pos : 15}</b> · updates automatically</p>
          </div>
        </aside>
      </header>

      {/* HOW IT WORKS — genuinely a 3-step sequence, so numbering earns its place */}
      <section className="mc-section" id="how">
        <div className="mc-section-head animate-on-scroll">
          <span className="mc-eyebrow">How it works</span>
          <h2>From booking to called in three steps</h2>
        </div>
        <ol className="mc-steps animate-on-scroll">
          <li>
            <span className="mc-step-n">01</span>
            <h3>Pick a doctor</h3>
            <p>Browse clinics near you and open a doctor's live clinic page.</p>
          </li>
          <li>
            <span className="mc-step-n">02</span>
            <h3>Join the queue</h3>
            <p>Book a slot and get a ticket. Your position and ETA appear instantly.</p>
          </li>
          <li>
            <span className="mc-step-n">03</span>
            <h3>Arrive on time</h3>
            <p>Watch the queue move in real time and walk in right before your turn.</p>
          </li>
        </ol>
      </section>

      {/* FEATURES */}
      <section className="mc-section mc-section-alt" id="features">
        <div className="mc-section-head animate-on-scroll">
          <span className="mc-eyebrow">Built for the waiting room</span>
          <h2>Everything a busy clinic needs</h2>
        </div>
        <div className="mc-features animate-on-scroll">
          <article className="mc-card">
            <span className="mc-feat-ico">◷</span>
            <h3>Live queue &amp; ETA</h3>
            <p>Positions and wait times recalculate the moment a visit ends — for every patient at once.</p>
          </article>
          <article className="mc-card">
            <span className="mc-feat-ico">⊞</span>
            <h3>Doctor dashboard</h3>
            <p>Call the next patient, mark visits complete, and manage availability from one screen.</p>
          </article>
          <article className="mc-card">
            <span className="mc-feat-ico">❤</span>
            <h3>Patient history</h3>
            <p>Full medical history, prescriptions, and reports in one secure, centralized record.</p>
          </article>
          <article className="mc-card">
            <span className="mc-feat-ico">✦</span>
            <h3>AI clinical assistant</h3>
            <p>Surface context-aware insights from a patient's metrics right when the doctor needs them.</p>
          </article>
        </div>
      </section>

      {/* TRUST — real stat pairing, no vanity gradient */}
      <section className="mc-trust animate-on-scroll" id="trust">
        <div className="mc-trust-inner">
          <div className="mc-trust-lead">
            <span className="mc-eyebrow mc-eyebrow-light">Why clinics switch</span>
            <h2>Less crowding. Shorter waits. Happier patients.</h2>
          </div>
          <div className="mc-trust-stats">
            <div className="mc-stat">
              <span className="mc-stat-n">30%</span>
              <span className="mc-stat-l">shorter perceived wait</span>
            </div>
            <div className="mc-stat">
              <span className="mc-stat-n">15<small>min</small></span>
              <span className="mc-stat-l">per patient, live-calculated</span>
            </div>
            <div className="mc-stat">
              <span className="mc-stat-n">0</span>
              <span className="mc-stat-l">"how long more?" calls</span>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mc-section">
        <div className="mc-section-head animate-on-scroll">
          <span className="mc-eyebrow">From the front desk</span>
          <h2>Doctors who made the switch</h2>
        </div>
        <div className="mc-quotes animate-on-scroll">
          <figure className="mc-quote">
            <blockquote>"MedClic revolutionized our patient flow and cut front-desk work noticeably. Patients arrive right on time now."</blockquote>
            <figcaption><span className="mc-q-avatar">SC</span><div><strong>Dr. Sapna Chaudhary</strong><span>Family clinic · Anand, Gujarat</span></div></figcaption>
          </figure>
          <figure className="mc-quote">
            <blockquote>"The live wait times alone improved our patient experience. People stop crowding the lobby and trust the queue."</blockquote>
            <figcaption><span className="mc-q-avatar">MP</span><div><strong>Dr. Michael Parmar</strong><span>Clinic · Vadodara, Gujarat</span></div></figcaption>
          </figure>
        </div>
      </section>

      {/* CTA */}
      <section className="mc-cta animate-on-scroll">
        <div className="mc-cta-inner">
          <h2>Give your waiting room a live queue.</h2>
          <p>Register your clinic in minutes and start seeing patients on schedule.</p>
          <button className="mc-btn mc-btn-coral mc-btn-lg" onClick={() => navigate("/clinic-registration")}>
            Register your clinic
          </button>
        </div>
      </section>

      <footer className="mc-footer" id="contact">
        <div className="mc-footer-grid">
          <div>
            <div className="mc-logo mc-logo-light"><span className="mc-logo-mark" aria-hidden="true" />MedClic</div>
            <p className="mc-footer-tag">Real-time clinic queues, since 2020.</p>
          </div>
          <div>
            <h4>Product</h4>
            <a href="#how">How it works</a>
            <a href="#features">Features</a>
            <a href="#trust">Trust</a>
          </div>
          <div>
            <h4>Contact</h4>
            <a href="tel:+911234545678">+91 12345-45678</a>
            <a href="mailto:support@medclic.com">support@medclic.com</a>
            <span>Vallabh Vidyanagar, Anand, Gujarat — 388120</span>
          </div>
        </div>
        <div className="mc-footer-base">© 2025 MedClic. All rights reserved.</div>
      </footer>
    </div>
  );
};

const css = `
  .mc-home { font-family: var(--mc-body); color: var(--mc-ink); background: var(--mc-paper); overflow-x: hidden; }
  .mc-home h1, .mc-home h2, .mc-home h3, .mc-home h4 { font-family: var(--mc-display); font-weight: 700; letter-spacing: -0.02em; margin: 0; }

  /* Nav */
  .mc-nav { position: fixed; top: 0; left: 0; right: 0; z-index: 100; display: flex; align-items: center; gap: 2rem;
    padding: 1rem clamp(1.25rem, 5vw, 4rem); background: rgba(244,247,246,0.82); backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--mc-line); }
  .mc-logo { display: flex; align-items: center; gap: 0.55rem; font-family: var(--mc-display); font-weight: 800;
    font-size: 1.3rem; color: var(--mc-teal); }
  .mc-logo-mark { width: 20px; height: 20px; border-radius: 6px; background: var(--mc-teal);
    box-shadow: inset 0 0 0 3px var(--mc-paper), 0 0 0 2px var(--mc-teal); position: relative; }
  .mc-logo-mark::after { content:""; position:absolute; inset:0; margin:auto; width:8px; height:2px; background: var(--mc-coral); border-radius: 2px; }
  .mc-nav-links { display: flex; gap: 1.75rem; list-style: none; margin: 0; padding: 0; margin-left: auto; }
  .mc-nav-link { color: var(--mc-ink-600); text-decoration: none; font-weight: 500; font-size: 0.95rem; }
  .mc-nav-link:hover { color: var(--mc-teal); }
  .mc-nav-actions { display: flex; gap: 0.6rem; }

  /* Buttons */
  .mc-btn { font-family: var(--mc-body); font-weight: 600; font-size: 0.95rem; border-radius: 999px; padding: 0.65rem 1.25rem;
    cursor: pointer; border: 1px solid transparent; transition: transform .15s ease, box-shadow .15s ease, background .15s ease; }
  .mc-btn:hover { transform: translateY(-1px); }
  .mc-btn:focus-visible { outline: 3px solid var(--mc-coral); outline-offset: 2px; }
  .mc-btn-lg { padding: 0.9rem 1.6rem; font-size: 1rem; }
  .mc-btn-primary { background: var(--mc-teal); color: #fff; box-shadow: var(--mc-shadow-sm); }
  .mc-btn-primary:hover { background: var(--mc-teal-700); box-shadow: var(--mc-shadow); }
  .mc-btn-ghost { background: transparent; color: var(--mc-teal); border-color: var(--mc-line); }
  .mc-btn-ghost:hover { background: var(--mc-mint); }
  .mc-btn-coral { background: var(--mc-coral); color: #fff; box-shadow: 0 8px 24px rgba(232,102,61,0.28); }
  .mc-btn-coral:hover { background: #d9572f; }

  /* Hero */
  .mc-hero { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center;
    padding: clamp(8rem, 14vh, 11rem) clamp(1.25rem, 5vw, 4rem) clamp(4rem, 8vh, 6rem); max-width: 1240px; margin: 0 auto; }
  .mc-eyebrow { display: inline-block; font-family: var(--mc-mono); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em;
    text-transform: uppercase; color: var(--mc-teal-600); background: var(--mc-mint); padding: 0.35rem 0.7rem; border-radius: 999px; margin-bottom: 1.25rem; }
  .mc-eyebrow-light { color: #bfe6dd; background: rgba(255,255,255,0.1); }
  .mc-hero-copy h1 { font-size: clamp(2.6rem, 6vw, 4.4rem); line-height: 1.02; font-weight: 800; }
  .mc-underline { position: relative; white-space: nowrap; color: var(--mc-teal); }
  .mc-underline::after { content:""; position:absolute; left:0; right:0; bottom: 0.06em; height: 0.16em; background: var(--mc-coral); border-radius: 3px; }
  .mc-hero-copy p { font-size: 1.18rem; color: var(--mc-ink-600); line-height: 1.6; margin: 1.4rem 0 2rem; max-width: 33ch; }
  .mc-hero-actions { display: flex; gap: 0.8rem; flex-wrap: wrap; }

  /* The live queue ticket — signature */
  .mc-hero-ticket { display: flex; justify-content: center; }
  .mc-ticket { width: 100%; max-width: 400px; background: var(--mc-white); border-radius: var(--mc-r-lg);
    border: 1px solid var(--mc-line); box-shadow: var(--mc-shadow-lg); padding: 1.5rem; position: relative; }
  .mc-ticket::before { content:""; position:absolute; left:0; right:0; top: 50%; height: 22px; pointer-events:none; }
  .mc-ticket-top { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; }
  .mc-ticket-clinic { display: flex; align-items: center; gap: 0.7rem; }
  .mc-ticket-avatar { width: 42px; height: 42px; border-radius: 12px; background: var(--mc-teal); color:#fff;
    display: grid; place-items: center; font-family: var(--mc-display); font-weight: 700; font-size: 0.95rem; }
  .mc-ticket-clinic strong { display: block; font-family: var(--mc-display); font-size: 1rem; color: var(--mc-ink); }
  .mc-ticket-clinic span { font-size: 0.82rem; color: var(--mc-ink-400); }
  .mc-live { display: inline-flex; align-items: center; gap: 0.4rem; font-family: var(--mc-mono); font-size: 0.72rem;
    font-weight: 700; letter-spacing: 0.1em; color: var(--mc-coral); background: var(--mc-coral-soft); padding: 0.3rem 0.55rem; border-radius: 999px; }
  .mc-live-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--mc-coral); animation: mc-pulse 1.8s infinite; }
  .mc-ticket-body { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin: 1.5rem 0 1rem; }
  .mc-ticket-metric { background: var(--mc-paper); border: 1px solid var(--mc-line); border-radius: var(--mc-r); padding: 1rem; }
  .mc-ticket-label { display: block; font-size: 0.78rem; color: var(--mc-ink-400); margin-bottom: 0.3rem; }
  .mc-ticket-pos { font-family: var(--mc-mono); font-weight: 700; font-size: 2.4rem; color: var(--mc-teal); line-height: 1; }
  .mc-ticket-eta { font-family: var(--mc-mono); font-weight: 700; font-size: 2.4rem; color: var(--mc-coral); line-height: 1; }
  .mc-ticket-eta small, .mc-ticket-pos small { font-size: 0.9rem; }
  .mc-ticket-track { display: flex; gap: 6px; margin: 0.4rem 0 0.8rem; }
  .mc-tick { flex: 1; height: 7px; border-radius: 4px; background: var(--mc-mint-200); transition: background .4s ease; }
  .mc-tick.done { background: var(--mc-teal); }
  .mc-tick.now { background: var(--mc-coral); }
  .mc-ticket-foot { font-size: 0.82rem; color: var(--mc-ink-400); margin: 0; }
  .mc-ticket-foot b { color: var(--mc-ink); font-family: var(--mc-mono); }

  /* Sections */
  .mc-section { padding: clamp(4rem, 9vh, 6.5rem) clamp(1.25rem, 5vw, 4rem); max-width: 1240px; margin: 0 auto; }
  .mc-section-alt { background: var(--mc-white); max-width: none; border-block: 1px solid var(--mc-line); }
  .mc-section-alt > * { max-width: 1240px; margin-inline: auto; }
  .mc-section-head { margin-bottom: 3rem; }
  .mc-section-head h2 { font-size: clamp(1.9rem, 3.5vw, 2.7rem); max-width: 20ch; }

  /* Steps */
  .mc-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; counter-reset: none; }
  .mc-steps li { background: var(--mc-white); border: 1px solid var(--mc-line); border-radius: var(--mc-r-lg); padding: 2rem; position: relative; }
  .mc-step-n { font-family: var(--mc-mono); font-size: 0.85rem; font-weight: 700; color: var(--mc-coral); letter-spacing: 0.1em; }
  .mc-steps h3 { font-size: 1.3rem; margin: 0.8rem 0 0.5rem; }
  .mc-steps p { color: var(--mc-ink-600); margin: 0; line-height: 1.55; }

  /* Features */
  .mc-features { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; }
  .mc-card { background: var(--mc-paper); border: 1px solid var(--mc-line); border-radius: var(--mc-r-lg); padding: 1.75rem; transition: transform .2s ease, box-shadow .2s ease; }
  .mc-card:hover { transform: translateY(-6px); box-shadow: var(--mc-shadow); }
  .mc-feat-ico { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 14px; background: var(--mc-mint);
    color: var(--mc-teal); font-size: 1.35rem; margin-bottom: 1.1rem; }
  .mc-card h3 { font-size: 1.15rem; margin-bottom: 0.4rem; }
  .mc-card p { color: var(--mc-ink-600); margin: 0; font-size: 0.95rem; line-height: 1.55; }

  /* Trust band */
  .mc-trust { background: var(--mc-teal); color: #fff; padding: clamp(3.5rem, 8vh, 5.5rem) clamp(1.25rem, 5vw, 4rem); }
  .mc-trust-inner { max-width: 1240px; margin: 0 auto; display: grid; grid-template-columns: 1fr 1.1fr; gap: 3rem; align-items: center; }
  .mc-trust h2 { font-size: clamp(1.8rem, 3.2vw, 2.5rem); color: #fff; max-width: 16ch; }
  .mc-trust-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
  .mc-stat { background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14); border-radius: var(--mc-r); padding: 1.5rem 1.25rem; }
  .mc-stat-n { display: block; font-family: var(--mc-mono); font-weight: 700; font-size: 2.4rem; color: #fff; line-height: 1; }
  .mc-stat-n small { font-size: 1rem; color: #bfe6dd; }
  .mc-stat-l { display: block; margin-top: 0.5rem; font-size: 0.88rem; color: #bfe6dd; }

  /* Quotes */
  .mc-quotes { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
  .mc-quote { margin: 0; background: var(--mc-white); border: 1px solid var(--mc-line); border-radius: var(--mc-r-lg); padding: 2rem; }
  .mc-quote blockquote { margin: 0 0 1.5rem; font-family: var(--mc-display); font-size: 1.25rem; line-height: 1.4; color: var(--mc-ink); }
  .mc-quote figcaption { display: flex; align-items: center; gap: 0.8rem; }
  .mc-q-avatar { width: 44px; height: 44px; border-radius: 12px; background: var(--mc-mint); color: var(--mc-teal);
    display: grid; place-items: center; font-family: var(--mc-display); font-weight: 700; }
  .mc-quote figcaption strong { display: block; font-family: var(--mc-display); }
  .mc-quote figcaption span { font-size: 0.85rem; color: var(--mc-ink-400); }

  /* CTA */
  .mc-cta { padding: 0 clamp(1.25rem, 5vw, 4rem) clamp(4rem, 8vh, 6rem); }
  .mc-cta-inner { max-width: 1240px; margin: 0 auto; background: var(--mc-ink); color: #fff; border-radius: var(--mc-r-lg);
    padding: clamp(3rem, 6vw, 4.5rem); text-align: center; }
  .mc-cta h2 { font-size: clamp(1.9rem, 3.5vw, 2.7rem); color: #fff; margin-bottom: 0.8rem; }
  .mc-cta p { color: #b7c5c1; margin: 0 0 2rem; font-size: 1.1rem; }

  /* Footer */
  .mc-footer { background: var(--mc-ink); color: #9fb0ac; padding: clamp(3rem, 6vh, 4rem) clamp(1.25rem, 5vw, 4rem) 2rem; border-top: 1px solid rgba(255,255,255,0.08); }
  .mc-footer-grid { max-width: 1240px; margin: 0 auto; display: grid; grid-template-columns: 1.6fr 1fr 1fr; gap: 2.5rem; }
  .mc-logo-light { color: #fff; }
  .mc-footer-tag { margin: 0.8rem 0 0; max-width: 28ch; }
  .mc-footer h4 { color: #fff; font-family: var(--mc-display); margin: 0 0 1rem; font-size: 1rem; }
  .mc-footer a, .mc-footer span { display: block; color: #9fb0ac; text-decoration: none; margin-bottom: 0.6rem; font-size: 0.92rem; }
  .mc-footer a:hover { color: var(--mc-coral); }
  .mc-footer-base { max-width: 1240px; margin: 2.5rem auto 0; padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.08); text-align: center; font-size: 0.85rem; }

  /* Reveal */
  .animate-on-scroll { opacity: 0; transform: translateY(24px); }
  .animate-on-scroll.visible { opacity: 1; transform: none; transition: opacity .6s ease, transform .6s ease; }

  @media (max-width: 900px) {
    .mc-hero { grid-template-columns: 1fr; }
    .mc-trust-inner { grid-template-columns: 1fr; }
    .mc-features { grid-template-columns: repeat(2, 1fr); }
    .mc-steps { grid-template-columns: 1fr; }
    .mc-quotes { grid-template-columns: 1fr; }
    .mc-nav-links { display: none; }
    .mc-footer-grid { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 560px) {
    .mc-features { grid-template-columns: 1fr; }
    .mc-trust-stats { grid-template-columns: 1fr; }
    .mc-nav-actions .mc-btn-ghost { display: none; }
  }
`;

export default Home;
