
:root {
  --bg: #f5f5f7;
  --white: #ffffff;
  --text: #1d1d1f;
  --muted: #6e6e73;
  --blue: #0071e3;
  --border: #e5e5e7;
  --radius: 22px;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html { scroll-behavior: smooth; }

body {
  background: var(--bg);
  color: var(--text);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  line-height: 1.6;
}

a { text-decoration: none; color: inherit; }

.navbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 17px 8%;
  background: rgba(255,255,255,.88);
  backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border);
}

.logo {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -1px;
}

.logo span { color: var(--blue); }

nav {
  display: flex;
  align-items: center;
  gap: 28px;
  font-size: 14px;
  font-weight: 600;
}

nav a:hover { color: var(--blue); }

.nav-login {
  background: var(--blue);
  color: white;
  border: 0;
  padding: 10px 19px;
  border-radius: 30px;
  cursor: pointer;
}

.menu-btn { display: none; }

.hero {
  min-height: 570px;
  padding: 90px 10%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 50px;
  background: radial-gradient(circle at 80% 40%, #dcecff, transparent 35%);
}

.hero-content { max-width: 570px; }

.eyebrow {
  color: var(--blue);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
}

.hero h1 {
  font-size: clamp(48px, 7vw, 76px);
  line-height: 1.05;
  letter-spacing: -4px;
  margin: 20px 0;
}

.hero h1 span { color: var(--blue); }

.hero p, .section-heading p, .contact-section p {
  color: var(--muted);
  max-width: 550px;
}

.primary-btn {
  display: inline-block;
  background: var(--blue);
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 30px;
  font-weight: 700;
  margin-top: 25px;
  cursor: pointer;
  transition: .2s;
}

.primary-btn:hover { background: #005bb5; transform: translateY(-2px); }

.hero-card {
  background: white;
  padding: 38px;
  border-radius: 30px;
  width: 310px;
  box-shadow: 0 20px 70px #173d6815;
}

.hero-card > span { font-size: 50px; }
.hero-card h3 { margin: 15px 0 5px; font-size: 23px; }
.hero-card p { font-size: 14px; }

.mini-stats {
  display: flex;
  gap: 35px;
  margin-top: 30px;
}

.mini-stats div { display: flex; flex-direction: column; }
.mini-stats strong { font-size: 24px; }
.mini-stats small { color: var(--muted); }

.section {
  padding: 90px 9%;
}

.section-heading { margin-bottom: 35px; }
.section-heading h2, .about-section h2, .contact-section h2 {
  font-size: clamp(30px, 4vw, 46px);
  letter-spacing: -2px;
  margin: 10px 0;
}

.semester-grid, .subject-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.semester-card, .subject-card {
  background: white;
  padding: 30px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: .2s;
}

.semester-card:hover, .subject-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px #0000000c;
  border-color: #b9d8ff;
}

.semester-card .number {
  color: var(--blue);
  font-size: 35px;
  font-weight: 800;
}

.semester-card h3, .subject-card h3 { font-size: 20px; }
.semester-card p, .subject-card p { color: var(--muted); font-size: 13px; }

.subject-card { text-align: center; }
.subject-card .subject-icon { font-size: 32px; }

.resource-section { padding-top: 35px; }

.hidden { display: none !important; }

.back-btn, .text-btn {
  border: 0;
  background: transparent;
  color: var(--blue);
  font-weight: 700;
  cursor: pointer;
  margin-bottom: 25px;
}

.tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 25px;
}

.tab {
  padding: 11px 22px;
  border-radius: 30px;
  border: 1px solid var(--border);
  background: white;
  cursor: pointer;
  font-weight: 600;
}

.tab.active { background: var(--text); color: white; }

.resource-list { display: grid; gap: 14px; }

.resource-item {
  background: white;
  padding: 22px;
  border-radius: 16px;
  border: 1px solid var(--border);
}

.resource-item h3 { margin-bottom: 8px; }
.resource-item p { white-space: pre-wrap; overflow-wrap: anywhere; }
.resource-item .muted { color: var(--muted); font-size: 13px; }

.locked-answer {
  margin-top: 14px;
  padding: 16px;
  background: #f1f6ff;
  border-radius: 12px;
}

.about-section, .contact-section {
  background: white;
  text-align: center;
}

.about-section p, .contact-section p {
  margin: auto;
}

footer {
  padding: 40px 8%;
  text-align: center;
  color: var(--muted);
}

footer .logo { color: var(--text); }
.credit { font-weight: 800; color: var(--blue); margin: 12px 0; }
.copyright { font-size: 12px; }

.modal {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 20px;
  background: #0008;
  overflow-y: auto;
}

.modal-card {
  background: white;
  width: min(100%, 440px);
  padding: 35px;
  border-radius: 24px;
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-card h2 { font-size: 30px; margin: 8px 0 20px; }
.close-btn {
  position: absolute;
  right: 20px;
  top: 15px;
  border: none;
  background: none;
  font-size: 28px;
  cursor: pointer;
}

input, textarea, select {
  width: 100%;
  padding: 13px;
  margin: 8px 0;
  border: 1px solid var(--border);
  border-radius: 12px;
  font: inherit;
  background: white;
}

textarea { min-height: 100px; resize: vertical; }

.full-btn { width: 100%; }

.message { color: var(--blue); font-size: 13px; margin: 12px 0; }
.price { font-size: 48px; font-weight: 800; margin: 15px 0; }
.muted { color: var(--muted); font-size: 13px; }

.admin-card { width: min(100%, 650px); }
.admin-card h3 { margin-top: 25px; }

.admin-row {
  background: var(--bg);
  border-radius: 12px;
  padding: 13px;
  margin: 8px 0;
  overflow-wrap: anywhere;
}

.admin-row button {
  margin: 7px 5px 0 0;
  padding: 7px 12px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

@media(max-width: 750px) {
  .navbar { padding: 15px 5%; }
  .menu-btn {
    display: block;
    border: none;
    background: none;
    font-size: 24px;
  }
  nav {
    display: none;
    position: absolute;
    top: 65px;
    left: 0;
    width: 100%;
    background: white;
    padding: 25px;
    flex-direction: column;
  }
  nav.open { display: flex; }
  .hero {
    padding: 65px 7%;
    flex-direction: column;
    align-items: flex-start;
  }
  .hero-card { width: 100%; }
  .section { padding: 65px 6%; }
  .semester-grid, .subject-grid { grid-template-columns: 1fr; }
}
