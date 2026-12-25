import { useState, useEffect, useRef, Fragment } from "react";
import emailjs from "@emailjs/browser";
import { data } from "./data/portfolio";
import { emailjsConfig, isEmailJsConfigured } from "./config/emailjs";

function useCountUp(target, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const p = Math.min((ts - startTime) / duration, 1);
      setCount(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function Typewriter({ words }) {
  const [idx, setIdx] = useState(0);
  const [char, setChar] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [text, setText] = useState("");
  useEffect(() => {
    const word = words[idx];
    const speed = deleting ? 45 : 85;
    const timer = setTimeout(() => {
      if (!deleting) {
        setText(word.slice(0, char + 1));
        if (char + 1 === word.length) setTimeout(() => setDeleting(true), 2000);
        else setChar(char + 1);
      } else {
        setText(word.slice(0, char - 1));
        if (char - 1 === 0) { setDeleting(false); setIdx((idx + 1) % words.length); setChar(0); }
        else setChar(char - 1);
      }
    }, speed);
    return () => clearTimeout(timer);
  }, [char, deleting, idx, words]);
  return <span className="typer">{text}<span className="cursor">|</span></span>;
}

function handleLogoClick(event) {
  if (window.location.pathname !== "/" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function SignLogo({ size = 48 }) {
  return (
    <img
      src="/sign.png"
      alt="Khawaja MR"
      style={{
        height: size,
        width: "auto",
        filter: "brightness(0) saturate(100%) invert(40%) sepia(90%) saturate(500%) hue-rotate(340deg) brightness(95%)",
        objectFit: "contain",
        cursor: "pointer",
      }}
    />
  );
}

function Particles() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const dots = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.5 + 0.1,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dots.forEach(d => {
        d.x += d.vx; d.y += d.vy;
        if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
        if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(229,72,29,${d.alpha})`; ctx.fill();
      });
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const dx = dots[i].x - dots[j].x; const dy = dots[i].y - dots[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(229,72,29,${0.08 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(dots[i].x, dots[i].y); ctx.lineTo(dots[j].x, dots[j].y); ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", resize); cancelAnimationFrame(animId); };
  }, []);
  return <canvas ref={canvasRef} className="particles-canvas" />;
}

function CursorGlow() {
  const ref = useRef(null);
  useEffect(() => {
    const move = e => { if (ref.current) { ref.current.style.left = e.clientX + "px"; ref.current.style.top = e.clientY + "px"; } };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return <div ref={ref} className="cursor-glow" />;
}

function Navbar({ onNavigateSection }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const links = ["About", "Skills", "Experience", "Projects", "Blogs", "Education", "Contact"];
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const go = id => { if (onNavigateSection) onNavigateSection(id.toLowerCase()); else document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };
  return (
    <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <a className="navbar__logo" href="/" aria-label="Khawaja MR home" onClick={handleLogoClick}>
        <SignLogo size={scrolled ? 36 : 44} />
      </a>
      <div className={`navbar__links ${menuOpen ? "open" : ""}`}>
        {links.map(l => <button key={l} className="navbar__link" onClick={() => go(l)}>{l}</button>)}
        <a href="mailto:khawaja.mr@hotmail.com" className="navbar__cta"><span className="dot-live" />Hire Me</a>
      </div>
      <button className={`hamburger ${menuOpen ? "active" : ""}`} onClick={() => setMenuOpen(!menuOpen)}>
        <span /><span /><span />
      </button>
    </nav>
  );
}

function Hero() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 80); return () => clearTimeout(t); }, []);
  return (
    <section className="hero" id="hero">
      <Particles />
      <CursorGlow />
      <div className="hero__bg-word" aria-hidden>MEDIA</div>
      <div className={`hero__inner ${loaded ? "loaded" : ""}`}>
        {/* LEFT */}
        <div className="hero__left">
          <div className="hero__badge"><span className="dot-live" />Available for Projects</div>
          <h1 className="hero__name">
            <span className="line1">Khawaja</span>
            <span className="line2">Mutti<em>-ur-</em>Rehman</span>
          </h1>
          <p className="hero__role">I'm a <Typewriter words={data.roles} /></p>
          <p className="hero__loc">◉ Rawalpindi, Pakistan</p>
          <div className="hero__btns">
            <button className="btn btn--primary" onClick={() => document.getElementById("projects").scrollIntoView({ behavior: "smooth" })}>View My Work ↓</button>
            <button className="btn btn--ghost" onClick={() => document.getElementById("contact").scrollIntoView({ behavior: "smooth" })}>Get In Touch</button>
          </div>
        </div>

        {/* RIGHT — photo */}
        <div className="hero__right">
          <div className="hero__photo-wrap">
            <div className="ring ring-1" /><div className="ring ring-2" /><div className="ring ring-3" />
            <div className="hero__photo-frame">
              <img src="/profile.jpg" alt="Khawaja Mutti-ur-Rehman" className="hero__photo" />
              <div className="hero__photo-shine" />
            </div>
            <div className="float-badge float-tl"><span>🎙️</span><span>Podcast Host</span></div>
            <div className="float-badge float-br"><span>🎬</span><span>3+ Yrs Exp</span></div>
            <div className="float-badge float-tr"><span>📻</span><span>FM Radio</span></div>
          </div>
        </div>
      </div>

      <div className="hero__scroll-cue">
        <div className="scroll-mouse"><div className="scroll-wheel" /></div>
        <span>Scroll</span>
      </div>
    </section>
  );
}

function StatCard({ value, suffix, label, start }) {
  const count = useCountUp(value, 2200, start);
  return (
    <div className="stat-card">
      <div className="stat-val">{count}<span className="stat-suffix">{suffix}</span></div>
      <div className="stat-label">{label}</div>
      <div className="stat-line" />
    </div>
  );
}
function Stats() {
  const [ref, inView] = useInView(0.3);
  return (
    <div className="stats-wrap" ref={ref}>
      {data.stats.map((s, i) => <StatCard key={i} {...s} start={inView} />)}
    </div>
  );
}

function About() {
  const [ref, inView] = useInView();
  return (
    <section className={`section about ${inView ? "vis" : ""}`} id="about" ref={ref}>
      <div className="sec-label">01 — About Me</div>
      <div className="about__grid">
        <div className="about__text">
          <h2 className="sec-title">Telling Stories That <span className="acc">Matter</span></h2>
          <p className="about__bio">{data.bio}</p>
          <div className="contact-rows">
            {[
              { icon: "✉", label: "Email", val: data.email, href: `mailto:${data.email}` },
              { icon: "📞", label: "Phone", val: data.phone },
              { icon: "📍", label: "Base", val: data.location },
            ].map((c, i) => (
              <div className="c-row" key={i}>
                <span className="c-icon">{c.icon}</span>
                <span className="c-label">{c.label}</span>
                {c.href ? <a href={c.href}>{c.val}</a> : <span>{c.val}</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="about__visual">
          <div className="about__photo-card">
            <img src="/about.webp" alt="Khawaja MR" className="about__photo" />
            <div className="about__photo-footer">
              <img src="/sign.png" alt="sig" className="about__sig" />
              <span>Media Specialist</span>
            </div>
          </div>
          <div className="sw-box">
            <div className="sw-title">Software Expertise</div>
            <div className="sw-tags">
              {data.software.map((s, i) => <span key={i} className="sw-tag">{s}</span>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  const [ref, inView] = useInView(0.1);
  return (
    <section className={`section skills ${inView ? "vis" : ""}`} id="skills" ref={ref}>
      <div className="sec-label">02 — Skills</div>
      <h2 className="sec-title">What I <span className="acc">Bring</span> to the Table</h2>
      <div className="skills-grid">
        {data.skills.map((s, i) => (
          <div key={i} className="sk-bar" style={{ transitionDelay: `${i * 60}ms` }}>
            <div className="sk-bar__top">
              <span className="sk-name">{s.name}</span>
              <span className="sk-pct">{s.level}%</span>
            </div>
            <div className="sk-track">
              <div className="sk-fill" style={{ width: inView ? `${s.level}%` : "0%", transitionDelay: `${i * 80}ms` }}>
                <div className="sk-glow" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  const [ref, inView] = useInView();
  return (
    <section className={`section exp ${inView ? "vis" : ""}`} id="experience" ref={ref}>
      <div className="sec-label">03 — Work Experience</div>
      <h2 className="sec-title">My <span className="acc">Journey</span></h2>
      <div className="timeline">
        {data.experience.map((e, i) => (
          <div className="tl-item" key={i} style={{ transitionDelay: `${i * 150}ms` }}>
            <div className="tl-dot"><div className="tl-dot-core" /></div>
            <div className="tl-card">
              <div className="tl-header">
                <div>
                  <h3 className="tl-role">{e.role}</h3>
                  <div className="tl-co">{e.company}{e.employmentType && ` · ${e.employmentType}`}</div>
                  {e.location && <div className="tl-period">{e.location}</div>}
                </div>
                <div className="tl-meta">
                  {e.current && <span className="live-badge"><span className="live-pulse" />Live</span>}
                  <span className="tl-period">{e.period}</span>
                </div>
              </div>
              <ul className="tl-list">
                {e.highlights.map((h, j) => <li key={j} style={{ transitionDelay: `${j * 50}ms` }}>{h}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const TC = { film: "#e5481d", podcast: "#ff7a45", event: "#c73f18", social: "#ff9066" };
const TI = { film: "🎬", podcast: "🎙️", event: "🎤", social: "📱" };
const TL = { film: "Film", podcast: "Podcast", event: "Event", social: "Social" };

function Projects({ onOpenProject }) {
  const [filter, setFilter] = useState("all");
  const [ref, inView] = useInView(0.1);
  const filtered = filter === "all" ? data.projects : data.projects.filter(p => p.type === filter);
  return (
    <section className={`section proj ${inView ? "vis" : ""}`} id="projects" ref={ref}>
      <div className="sec-label">04 — Projects</div>
      <h2 className="sec-title">Production <span className="acc">Highlights</span></h2>
      <div className="filters">
        {["all", "film", "podcast", "event", "social"].map(f => (
          <button key={f} className={`f-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
            {f === "all" ? "All Works" : `${TI[f]} ${TL[f]}`}
          </button>
        ))}
      </div>
      <div className="proj-grid">
        {filtered.map((p, i) => {
          const delay = { animationDelay: `${i * 55}ms` };
          const body = (
            <>
              <div className="proj-card__stripe" style={{ background: TC[p.type] }} />
              <div className="proj-card__ico" style={{ background: TC[p.type] + "22", color: TC[p.type] }}>{TI[p.type]}</div>
              <div className="proj-card__info">
                <div className="proj-card__name">{p.name}</div>
                <div className="proj-card__cat">{p.category}</div>
              </div>
              <div className="proj-card__arr" style={{ color: TC[p.type] }}>↗</div>
            </>
          );
          return p.url ? (
            <a
              key={`${p.name}-${i}`}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="proj-card"
              style={delay}
              aria-label={`${p.name} (opens in new tab)`}
            >
              {body}
            </a>
          ) : p.route ? (
            <a key={`${p.name}-${i}`} href={p.route} className="proj-card" style={delay} onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onOpenProject(p.route);
            }}>
              {body}
            </a>
          ) : (
            <div key={`${p.name}-${i}`} className="proj-card" style={delay}>
              {body}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Education() {
  const [ref, inView] = useInView();
  return (
    <section className={`section edu ${inView ? "vis" : ""}`} id="education" ref={ref}>
      <div className="sec-label">05 — Education & Certifications</div>
      <h2 className="sec-title">Academic <span className="acc">Background</span></h2>
      <div className="edu-grid">
        <div>
          <h3 className="edu-sub">Education</h3>
          {data.education.map((e, i) => (
            <div className="edu-card" key={i} style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="edu-year">{e.period}</div>
              <div className="edu-deg">{e.degree}</div>
              <div className="edu-inst">{e.institution} — {e.location}</div>
            </div>
          ))}
        </div>
        <div>
          <h3 className="edu-sub">Certifications</h3>
          {data.certifications.map((c, i) => (
            <div className="edu-card" key={i} style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="edu-year">{c.year}</div>
              <div className="edu-deg">{c.name}</div>
              <div className="edu-inst">{c.issuer}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [ref, inView] = useInView();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState(null);
  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const send = async e => {
    e.preventDefault();
    const { name, email, message } = form;
    if (!name?.trim() || !email?.trim() || !message?.trim()) return;
    if (!isEmailJsConfigured()) {
      setSendErr("Add VITE_EMAILJS_TEMPLATE_ID and VITE_EMAILJS_PUBLIC_KEY to your .env file (see src/config/emailjs.js).");
      return;
    }
    setSending(true);
    setSendErr(null);
    try {
      await emailjs.send(
        emailjsConfig.serviceId,
        emailjsConfig.templateId,
        {
          user_name: name.trim(),
          user_email: email.trim(),
          message: message.trim(),
          /* Default EmailJS / many templates use from_name — fixes “A message by ___ has been received” */
          from_name: name.trim(),
          from_email: email.trim(),
          to_email: data.email,
          reply_to: email.trim(),
        },
        { publicKey: emailjsConfig.publicKey },
      );
      setSent(true);
      setForm({ name: "", email: "", message: "" });
      setTimeout(() => setSent(false), 5000);
    } catch (err) {
      const msg = err?.text || err?.message || "Could not send. Please try again.";
      setSendErr(msg);
    } finally {
      setSending(false);
    }
  };
  return (
    <section className={`section contact ${inView ? "vis" : ""}`} id="contact" ref={ref}>
      <div className="sec-label">06 — Get In Touch</div>
      <h2 className="sec-title">Let's <span className="acc">Create</span> Together</h2>
      <div className="contact-grid">
        <div className="contact-info">
          <p className="contact-tagline">Have a project in mind? Let's craft something unforgettable.</p>
          {[
            { icon: "✉", label: "Email", val: data.email, href: `mailto:${data.email}` },
            { icon: "📞", label: "Phone", val: data.phone },
          ].map((c, i) => (
            <div className="ct-card" key={i}>
              <div className="ct-icon">{c.icon}</div>
              <div>
                <div className="ct-label">{c.label}</div>
                {c.href ? <a href={c.href}>{c.val}</a> : <span>{c.val}</span>}
              </div>
            </div>
          ))}
        </div>
        <form className="contact-form" onSubmit={send}>
          <input name="name" placeholder="Your Name" value={form.name} onChange={onChange} autoComplete="name" />
          <input name="email" type="email" placeholder="Your Email" value={form.email} onChange={onChange} autoComplete="email" />
          <textarea name="message" placeholder="Tell me about your project..." rows={5} value={form.message} onChange={onChange} />
          {sendErr && <p className="contact-form__err" role="alert">{sendErr}</p>}
          {!isEmailJsConfigured() && (
            <p className="contact-form__hint">Email sending uses EmailJS. Copy <code>.env.example</code> to <code>.env</code> and add your template ID and public key.</p>
          )}
          <button className="btn btn--primary" style={{ width: "100%" }} type="submit" disabled={sending}>
            {sent ? "✓ Message sent!" : sending ? "Sending…" : "Send Message →"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <a className="footer-logo" href="/" aria-label="Khawaja MR home" onClick={handleLogoClick}>
          <SignLogo size={56} />
        </a>
        <p className="footer-name">Khawaja Mutti-ur-Rehman</p>
        <p className="footer-role">Media Producer & Digital Content Specialist · Rawalpindi, Pakistan</p>
        <div className="footer-contacts">
          {data.social.map((s, i) => (
            <Fragment key={s.id}>
              {i > 0 && <span>·</span>}
              <a href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
            </Fragment>
          ))}
        </div>
        <p className="footer-copy">© 2026 Khawaja MR · All rights reserved · Made by Nouvix.ai</p>
      </div>
    </footer>
  );
}

const parvazProject = {
  lead: <>Tariq Khattak was different.<br/>The Parvaz Foundation was different.<br/>And so was the way their story needed to be told.</>,
  body: [
    "At the heart of Parvaz lies a simple yet powerful belief that Pakistan does not lack talent. It lacks leadership equal to its talent.",
    "Working with Engr. Tariq Khattak and the Parvaz Leadership & Growth Foundation gave me the opportunity to explore a different dimension of digital storytelling, one rooted in purpose, values, leadership and collective growth.",
    <>What particularly resonated with me was their philosophy of the <strong>1° Shift</strong>. The idea that small, deliberate changes, sustained over time, can fundamentally alter the course of individuals, institutions and societies.</>,
    "The creative challenge was to translate this philosophy into meaningful digital content while preserving the authenticity of Tariq Khattak’s voice and the institutional identity of Parvaz.",
  ],
  role: [
    "Researching and developing relevant topics and content ideas.",
    "Leading and actively participating in video production.",
    "Conducting collaborative team sessions to determine creative direction and future content strategy.",
    "Overseeing SEO and content discoverability across YouTube and social media platforms.",
    "Designing social media graphics and maintaining visual consistency across digital platforms.",
  ],
  closing: "This project reinforced something I deeply believe in as a creative professional. Some stories deserve more than visibility. They deserve to be understood.",
  skills: [
    "Creative Direction",
    "Content Strategy",
    "Video Production",
    "Digital Storytelling",
    "Search Engine Optimization (SEO)",
    "Graphic Design",
    "Social Media Management",
    "Brand Communication",
  ],
  videos: [
    "https://youtu.be/Y8-RdxbGmLs",
    "https://youtu.be/K6eskVt9vEE?si=epS2CcMOEB_41zNe",
    "https://youtu.be/mx1XNKKRjmY?si=XvXyW9lzxsGA35YP",
    "https://youtu.be/E96c7SN1uh0?si=j_B5t_jYj1sT7nYa",
  ],
};

const blogPosts = [
 { slug:"storytelling-in-digital-media", title:"The Power of Storytelling in Digital Media", category:"Digital Media", date:"Coming Soon", excerpt:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Explore how stories shape the way audiences connect with digital content.", body:["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.","Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.","Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Cras mattis consectetur purus sit amet fermentum."] },
 { slug:"behind-the-scenes-production", title:"Behind the Scenes of a Production Workflow", category:"Production", date:"Coming Soon", excerpt:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. A placeholder article about planning, production, and post-production.", body:["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet.","Sed posuere consectetur est at lobortis. Donec ullamcorper nulla non metus auctor fringilla. Praesent commodo cursus magna, vel scelerisque nisl consectetur et.","Aenean lacinia bibendum nulla sed consectetur. Maecenas faucibus mollis interdum."] },
 { slug:"building-a-digital-presence", title:"Building a Consistent Digital Presence", category:"Social Media", date:"Coming Soon", excerpt:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Placeholder thoughts on content strategy, consistency, and audience engagement.", body:["Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor. Nullam quis risus eget urna mollis ornare vel eu leo.","Maecenas sed diam eget risus varius blandit sit amet non magna. Vestibulum id ligula porta felis euismod semper.","Morbi leo risus, porta ac consectetur ac, vestibulum at eros."] }
];

function BlogCard({ post, onRead }) {
 return <article className="blog-card"><div className="blog-card-top"><span>{post.category}</span><span>{post.date}</span></div><h3>{post.title}</h3><p>{post.excerpt}</p><button className="blog-read" onClick={()=>onRead(post.slug)}>Read More <span>↗</span></button></article>;
}

function BlogsSection({ onRead, onAll }) {
 const [ref,inView]=useInView(0.1);
 return <section className={`section blogs-section ${inView?"vis":""}`} id="blogs" ref={ref}>
  <div className="sec-label">05 — Journal</div>
  <div className="blogs-heading"><h2 className="sec-title">Ideas & <span className="acc">Perspectives</span></h2><button className="btn btn--ghost" onClick={onAll}>View All Blogs ↗</button></div>
  <div className="blogs-grid">{blogPosts.map(post=><BlogCard key={post.slug} post={post} onRead={onRead}/>)}</div>
 </section>;
}

function BlogsPage({ onRead, onBack }) {
 useEffect(()=>{window.scrollTo(0,0);},[]);
 return <div className="app blog-page"><Navbar onNavigateSection={(id) => window.dispatchEvent(new CustomEvent("portfolio:navigate-section", { detail: id }))} /><main className="blog-page-content">
  <div className="sec-label">Journal / Articles</div><h1>Blogs & <span className="acc">Insights</span></h1><p className="blog-page-intro">Thoughts, experiences, and perspectives on media, production, and digital storytelling.</p>
  <div className="blogs-grid">{blogPosts.map(post=><BlogCard key={post.slug} post={post} onRead={onRead}/>)}</div>
 </main><Footer/></div>;
}

function BlogArticlePage({ post, onBack }) {
 useEffect(()=>{window.scrollTo(0,0);},[post?.slug]);
 if(!post)return null;
 return <div className="app blog-page"><Navbar onNavigateSection={(id) => window.dispatchEvent(new CustomEvent("portfolio:navigate-section", { detail: id }))} /><main className="blog-article">
  <div className="sec-label">{post.category} / Article</div><div className="blog-article-meta">{post.date} · 5 min read</div><h1>{post.title}</h1><p className="blog-article-lead">{post.excerpt}</p>
  <div className="blog-article-rule"/>
  <div className="blog-article-body">{post.body.map((paragraph,i)=><p key={i}>{paragraph}</p>)}</div>
  <button className="btn btn--ghost" onClick={onBack}>← All Blogs</button>
 </main><Footer/></div>;
}

const projectPages = {
 "/projects/parvaz-foundation": {
  ...parvazProject, number: "01", title: "Tariq Khattak", accentTitle: "The Parvaz Foundation", category: "Social Media Campaign", focus: "Social Media", accentFocus: "Campaign", mediaName: "Parvaz",
  contributions: [...new Set(["Videography","Campaign Planning","Search Engine Optimization (SEO)","Pre-Production","Post-Production",...parvazProject.skills])],
  background: <>
     <section>
      <h2 className="parvaz-label">About Tariq Khattak</h2>
      <p>Engr. Tariq Khattak is the Founder and CEO of the Parvaz Leadership &amp; Growth Foundation. Through Parvaz, he champions values-based leadership that seeks to strengthen Pakistan’s people, institutions and communities.</p>
     </section>
     <section>
      <h2 className="parvaz-label">About The Parvaz Foundation</h2>
      <p>Founded in 2022 in Islamabad, the Parvaz Leadership &amp; Growth Foundation is a not-for-profit institution dedicated to developing values-based leaders. Its work is guided by the 1° Shift philosophy: small, deliberate changes sustained over time can transform individuals, institutions and society.</p>
      <p>The foundation is rooted in seven values: Amanah, Ihsan, Khudi, Ilm, Khidmat, Shuja'at and Istiqamah. Its work spans leadership development, community engagement, governance and national futures.</p>
     </section>
  </>,
 },
 "/projects/green-pakistan-campaign": {
  number: "02",
  title: "Green Pakistan",
  accentTitle: "Campaign",
  category: "Digital Media Campaign",
  focus: "Environmental Awareness",
  accentFocus: "Campaign",
  mediaName: "Green Pakistan",
  lead: <>A Riphah FM 102.2 initiative.<br/>Using media to inspire a greener, healthier Pakistan.</>,
  body: [
   "Green Pakistan is an environmental awareness initiative by Riphah FM 102.2 that uses expert discussions, informative segments and storytelling to address climate change, conservation and sustainable living. The campaign explores issues such as deforestation, pollution, waste management and renewable energy, encouraging communities and young people to take meaningful action towards a greener Pakistan.",
  ],
  role: [
   "Developing the show's concept, format and creative direction.",
   "Planning and managing the complete pre-production and recording workflow.",
   "Designing the show's visual identity, background graphics and supporting visual assets.",
   "Handling production, video editing and post-production from recording to final delivery.",
   "Creating social media content and managing the campaign's digital presence and publishing.",
  ],
  contributions: [
   "Show Concept & Format Development",
   "Pre-Production & Planning",
   "Visual Identity & Background Graphics",
   "Production & Recording",
   "Video Editing & Post-Production",
   "Social Media Content Creation",
   "Social Media Management & Digital Publishing",
  ],
  videos: [
   "https://youtube.com/playlist?list=PLolZZhO6v0__iZjG2Fcn3Vp2q7FFt5ReN&si=3m2JSCEgLJE_Ag7w",
   "https://youtu.be/mMjaAyZ6DVA?si=VV0mleDkLkjN2L1W",
   "https://youtu.be/1zUSyqLz-mg?si=_vxtSCT2mrvH-RxW",
   "https://youtu.be/voQ7brhu1SA?si=dl6vmkhM4hZH1ntz",
  ],
  background: <section style={{gridColumn:"1 / -1"}}>
   <h2 className="parvaz-label">About Riphah FM 102.2</h2>
   <p>Established in 2009, Riphah FM 102.2 is the official campus radio station of Riphah International University. Guided by its motto, “Education with commitment, Information with truth, Entertainment with ethics,” the station combines learning, creativity and community engagement through programming on academics, culture, health and social issues.</p>
   <p>It also provides students with hands-on media training, helping them develop practical production skills and become confident, responsible communicators.</p>
  </section>,
 },
 "/projects/fall-of-dhaka": {
  number: "03",
  title: "Fall of",
  accentTitle: "Dhaka",
  category: "Documentary",
  focus: "Historical",
  accentFocus: "Documentary",
  mediaName: "Fall of Dhaka",
  lead: <>A university documentary project.<br/>Exploring a defining chapter in South Asian history through research and narration.</>,
  body: [
   "Fall of Dhaka is a university documentary project exploring the historical context of the 1971 separation of East Pakistan and the emergence of Bangladesh. It combines research, scripting and narration to present a complex chapter of South Asian history in an accessible academic format.",
  ],
  contributions: [
   "Voice-Over & Narration",
   "Scriptwriting",
   "Research & Data Collection",
   "Video Editing Practice",
  ],
  role: [
   "Serving as the primary voice-over artist, delivering the documentary's narration with a clear and appropriate tone.",
   "Contributing to the script and helping structure the historical narrative.",
   "Researching relevant historical information and gathering data to support the documentary.",
   "Practising video editing and gaining practical experience in assembling documentary content.",
  ],
  driveVideo: {
   url: "https://drive.google.com/file/d/1bUTal6YHx4E-i-4ZaJ2tgKku8yz8Olxf/view",
   embedUrl: "https://drive.google.com/file/d/1bUTal6YHx4E-i-4ZaJ2tgKku8yz8Olxf/preview",
   thumbnail: "/fall-of-dhaka.webp",
   title: "Fall of Dhaka",
  },
  background: <section style={{gridColumn:"1 / -1"}}>
   <h2 className="parvaz-label">About the University Project</h2>
   <p>Created as part of a university assignment, the documentary was an opportunity to apply academic learning to documentary production, with a particular emphasis on voice-over, research, scripting and practical editing experience.</p>
  </section>,
 },
};

function FeaturedDriveVideo({ video }) {
 const [showPlayer,setShowPlayer]=useState(false);
 return <div className="parvaz-video parvaz-drive-video">
  {showPlayer ? <iframe src={video.embedUrl} title={video.title + " documentary"} allow="fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
   <button type="button" className="parvaz-video-poster" aria-label={`Play ${video.title} documentary`} onClick={()=>setShowPlayer(true)}>
    <img src={video.thumbnail} alt={video.title + " documentary thumbnail"} loading="lazy" width="1672" height="941"/>
    <span className="parvaz-play-icon" aria-hidden="true">▶</span>
   </button>}
  <a href={video.url} target="_blank" rel="noopener noreferrer">Watch on Google Drive ↗</a>
 </div>;
}

function ProjectPage({ project, onBack }) {
 useEffect(() => { window.scrollTo(0,0); }, [project.number]);
 return <div className="app parvaz-page">
  <Navbar onNavigateSection={(id) => window.dispatchEvent(new CustomEvent("portfolio:navigate-section", { detail: id }))} />
  <main className="parvaz-content">
   <div className="sec-label">Selected Project / {project.category}</div><p className="parvaz-kicker">PROJECT {project.number}</p>
   <h1 className="parvaz-title">{project.title} <span className="acc">{project.accentTitle}</span></h1>
   <p className="parvaz-intro">{project.lead}</p>
   <div className="parvaz-rule"/>
   <div className="parvaz-columns">
    <div className="parvaz-overview">
     <div className="parvaz-label">Project Focus</div><h2>{project.focus}<br/><span className="acc">{project.accentFocus}</span></h2>
     <section className="parvaz-copy parvaz-overview-copy">
      <h2 className="parvaz-label">About the Project</h2>
      {project.body.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
     </section>
     <section className="parvaz-featured">
      <h2 className="parvaz-label">Featured</h2>
      {project.driveVideo ? <FeaturedDriveVideo key={project.driveVideo.url} video={project.driveVideo}/> : <div className="parvaz-video-grid">
       {project.videos.map((url,i)=>{
        const parsed=new URL(url);
        const playlistId=parsed.searchParams.get("list");
        const videoId=parsed.pathname.slice(1);
        const embedUrl=playlistId ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}` : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`;
        const title=playlistId ? `${project.mediaName} playlist` : `${project.mediaName} project video ${i+1}`;
        return <div className="parvaz-video" key={url}>
         <iframe src={embedUrl} title={title} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen; web-share" allowFullScreen />
         <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${title} on YouTube`}>{playlistId ? "Watch full playlist on YouTube ↗" : "Watch on YouTube ↗"}</a>
        </div>;
       })}
      </div>}
     </section>
    </div>
    <div>
     <div className="parvaz-label">My Contributions</div>
     {project.contributions.map((v,i)=><div className="parvaz-service" key={v}><span>{String(i+1).padStart(2,"0")}</span>{v}</div>)}
     {project.backgroundInSidebar && <div className="parvaz-copy parvaz-sidebar-background">{project.background}</div>}
    </div>
   </div>
   {!project.backgroundInSidebar && <section className="parvaz-copy parvaz-details">
    {project.role && <><h2 className="parvaz-label">My role encompassed</h2><ul className="parvaz-role">{project.role.map(item=><li key={item}>{item}</li>)}</ul></>}
    {project.closing && <p>{project.closing}</p>}
    <div className="parvaz-background">{project.background}</div>
   </section>}
   <button className={`btn btn--primary${project.backgroundInSidebar ? " parvaz-project-back" : ""}`} onClick={onBack}>Back to All Projects ↗</button>
  </main><Footer/></div>;
}

export default function App() {
 const [route,setRoute]=useState(window.location.pathname);
 useEffect(()=>{const pop=()=>setRoute(window.location.pathname);window.addEventListener("popstate",pop);return()=>window.removeEventListener("popstate",pop);},[]);
 const navigate=(path)=>{window.history.pushState({}, "", path);setRoute(path);window.scrollTo(0,0);};
 const backPortfolio=()=>navigate("/");
 const openBlogs=()=>navigate("/blogs");
 const navigateHomeToSection=(id)=>{
  if(window.location.pathname!=="/"){window.history.pushState({}, "", "/");setRoute("/");window.setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:"smooth"}),80);}
  else document.getElementById(id)?.scrollIntoView({behavior:"smooth"});
 };
 useEffect(()=>{const handler=(event)=>navigateHomeToSection(event.detail);window.addEventListener("portfolio:navigate-section",handler);return()=>window.removeEventListener("portfolio:navigate-section",handler);},[route]);
 const openArticle=(slug)=>navigate("/blogs/"+slug);
 useEffect(()=>{
  if(route==="/blogs/tariq-khattak-the-parvaz-foundation"){
   window.history.replaceState({}, "", "/projects/parvaz-foundation");
   setRoute("/projects/parvaz-foundation");
  }
 },[route]);
 const project=projectPages[route==="/blogs/tariq-khattak-the-parvaz-foundation" ? "/projects/parvaz-foundation" : route];
 if(project)return <ProjectPage project={project} onBack={()=>navigateHomeToSection("projects")}/>;
 if(route==="/blogs")return <BlogsPage onRead={openArticle} onBack={backPortfolio}/>;
 if(route.startsWith("/blogs/"))return <BlogArticlePage post={blogPosts.find(p=>route==="/blogs/"+p.slug)} onBack={openBlogs}/>;
 return <div className="app"><Navbar/><Hero/><Stats/><About/><Skills/><Experience/><Projects onOpenProject={navigate}/><BlogsSection onRead={openArticle} onAll={openBlogs}/><Education/><Contact/><Footer/></div>;
}
