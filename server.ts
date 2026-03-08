import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS business_lines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_id TEXT,
    title_en TEXT,
    pt_name TEXT,
    icon TEXT,
    short_desc_id TEXT,
    short_desc_en TEXT,
    long_desc_id TEXT,
    long_desc_en TEXT,
    image TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS management (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    position_id TEXT,
    position_en TEXT,
    category TEXT,
    bio_id TEXT,
    bio_en TEXT,
    photo TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_id TEXT,
    title_en TEXT,
    slug TEXT UNIQUE,
    category TEXT,
    summary_id TEXT,
    summary_en TEXT,
    content_id TEXT,
    content_en TEXT,
    thumbnail TEXT,
    status TEXT DEFAULT 'published',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS timeline (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    period TEXT,
    title_id TEXT,
    title_en TEXT,
    description_id TEXT,
    description_en TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_id TEXT,
    title_en TEXT,
    type TEXT,
    url TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    company TEXT,
    email TEXT,
    phone TEXT,
    subject TEXT,
    message TEXT,
    status TEXT DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  );
`);

// Seed initial data if empty
const settingsCount = db.prepare("SELECT COUNT(*) as count FROM settings").get() as { count: number };
if (settingsCount.count === 0) {
  const initialSettings = [
    ['company_name', 'AIC HOLDING'],
    ['company_full_name', 'AIC HOLDING (Anugerah Insan Cipta)'],
    ['tagline_id', "MENGHUBUNGKAN SUMBER DAYA INDONESIA KE PASAR GLOBAL"],
    ['tagline_en', "CONNECTING INDONESIA'S RESOURCES TO GLOBAL MARKET"],
    ['description_id', 'AIC HOLDING (Anugerah Insan Cipta) bukan sekadar perusahaan induk; kami adalah Electronic-Driven Holding Group yang berdiri di garda depan industri strategis Indonesia.'],
    ['description_en', 'AIC HOLDING (Anugerah Insan Cipta) is not just a holding company; we are an Electronic-Driven Holding Group standing at the forefront of Indonesia\'s strategic industries.'],
    ['address', 'Central Business Office (AIC–CBO), Kalimantan Barat'],
    ['phone', '+62 813-6666-775'],
    ['whatsapp', '08136666775'],
    ['email', 'info@aicholding.com'],
    ['legal_id', 'SK Notaris No: 021/DSN/N/SKVI/2023'],
    ['legal_en', 'Notary Decree No: 021/DSN/N/SKVI/2023'],
    ['vision_id', 'Menjadi perusahaan induk global yang memimpin transformasi di sektor komoditas dan energi melalui sinergi strategis, inovasi berkelanjutan, dan integritas yang tidak tergoyahkan.'],
    ['vision_en', 'To be a global holding company leading transformation in the commodity and energy sectors through strategic synergy, sustainable innovation, and unwavering integrity.'],
  ];
  const insertSetting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  initialSettings.forEach(s => insertSetting.run(s[0], s[1]));

  // Seed Business Lines
  const businessLines = [
    ['GLOBAL TRADE & EXPORT', 'GLOBAL TRADE & EXPORT', 'PT. NASYINDO GOLDEN AGRI', 'Globe', 'Solusi perdagangan global dan ekspor komoditas.', 'Global trade and commodity export solutions.', 'Berfokus pada perdagangan global dan ekspor komoditas, dengan orientasi pasar nasional dan internasional serta penguatan akses pasar jangka panjang.', 'Focusing on global trade and commodity exports, with national and international market orientation and strengthening long-term market access.', 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=800', 1],
    ['ENERGI OIL & GAS', 'ENERGY OIL & GAS', 'PT. PETROLEUM CAPSOIL PACIFIC', 'Fuel', 'Distribusi dan pengembangan bisnis energi, minyak, dan gas.', 'Distribution and development of energy, oil, and gas businesses.', 'Bergerak di sektor energi, minyak, dan gas untuk mendukung kebutuhan distribusi, operasional, dan pengembangan bisnis energi strategis.', 'Operating in the energy, oil, and gas sectors to support distribution, operational needs, and strategic energy business development.', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800', 2],
    ['SUPPLIER & LOGISTIK', 'SUPPLIER & LOGISTICS', 'PT. AMARCOM QATARIUM CAPSOIL', 'Truck', 'Layanan rantai pasok, distribusi, dan logistik.', 'Supply chain, distribution, and logistics services.', 'Melayani kebutuhan rantai pasok, distribusi, perdagangan domestik, serta dukungan logistik untuk memperkuat stabilitas dan efisiensi operasional.', 'Serving supply chain, distribution, domestic trade, and logistics support needs to strengthen operational stability and efficiency.', 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800', 3],
    ['KONTRAKTOR & INDUSTRI', 'CONTRACTOR & INDUSTRY', 'PT. ANUGERAH INSAN CIPTA', 'HardHat', 'Spesialisasi konstruksi, industri, dan proyek strategis.', 'Specializing in construction, industry, and strategic projects.', 'Berfokus pada konstruksi, pengembangan industri, dan proyek strategis yang mendukung pertumbuhan infrastruktur dan energi masa depan.', 'Focusing on construction, industrial development, and strategic projects that support future infrastructure and energy growth.', 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800', 4],
  ];
  const insertBusiness = db.prepare("INSERT INTO business_lines (title_id, title_en, pt_name, icon, short_desc_id, short_desc_en, long_desc_id, long_desc_en, image, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
  businessLines.forEach(b => insertBusiness.run(...b));

  // Seed Management
  const management = [
    ['Syarif Effendie Noor', 'Chairman & Chief Executive Officer', 'Chairman & Chief Executive Officer', 'Executive', 'Pendiri dan pemimpin utama AIC Holding, berpengalaman lebih dari dua dekade dalam industri konstruksi, komoditas, dan energi.', 'Founder and main leader of AIC Holding, with over two decades of experience in the construction, commodity, and energy industries.', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400', 1],
    ['Syarif Axln Djoe Noor', 'Administrative Shareholder & Corporate Strategy', 'Administrative Shareholder & Corporate Strategy', 'Strategy', 'Bertanggung jawab atas pengendalian strategis dan administrasi pemegang saham.', 'Responsible for strategic control and shareholder administration.', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400', 2],
    ['Syarif Amar Coverfill Noor', 'Administrative Shareholder & Proxy', 'Administrative Shareholder & Proxy', 'Strategy', 'Mendukung tata kelola perusahaan dan representasi strategis.', 'Supporting corporate governance and strategic representation.', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400', 3],
    ['Fery Ferdinan', 'Legal Owner & Proxy', 'Legal Owner & Proxy', 'Legal', 'Mengawasi aspek legalitas dan kepatuhan perusahaan.', 'Overseeing legality and corporate compliance aspects.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400', 4],
    ['Mr. Oii Kick Lee', 'Commercial Management & International Documentation', 'Commercial Management & International Documentation', 'Operations', 'Ahli dalam manajemen komersial dan dokumentasi perdagangan internasional.', 'Expert in commercial management and international trade documentation.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400', 5],
  ];
  const insertManagement = db.prepare("INSERT INTO management (name, position_id, position_en, category, bio_id, bio_en, photo, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  management.forEach(m => insertManagement.run(...m));

  // Seed Timeline
  const timeline = [
    ['2005 – 2010', 'Fondasi Keunggulan', 'The Foundation of Excellence', 'Fokus awal pada konstruksi infrastruktur, pekerjaan sipil, pembangunan jembatan, dan struktur baja.', 'Initial focus on infrastructure construction, civil works, bridge building, and steel structures.', 1],
    ['2010 – 2020', 'Ekspansi Pasar Global', 'Global Market Expansion', 'Ekspansi ke pasar internasional melalui ekspor komoditas kelapa sawit.', 'Expansion into international markets through palm oil commodity exports.', 2],
    ['2020 – 2023', 'Pertumbuhan Strategis & Diversifikasi', 'Strategic Growth & Diversification', 'Pendirian PT. AMARCOM QATARIUM CAPSOIL dan PT. NASYINDO GOLDEN AGRI.', 'Establishment of PT. AMARCOM QATARIUM CAPSOIL and PT. NASYINDO GOLDEN AGRI.', 3],
    ['2023 – Present', 'Konsolidasi & Energi Masa Depan', 'Consolidation & Future Energy', 'Konsolidasi seluruh unit bisnis di bawah AIC HOLDING dan berdirinya PT. PETROLEUM CAPSOIL PACIFIC.', 'Consolidation of all business units under AIC HOLDING and the establishment of PT. PETROLEUM CAPSOIL PACIFIC.', 4],
  ];
  const insertTimeline = db.prepare("INSERT INTO timeline (period, title_id, title_en, description_id, description_en, sort_order) VALUES (?, ?, ?, ?, ?, ?)");
  timeline.forEach(t => insertTimeline.run(...t));

  // Seed Admin User
  db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run('admin', 'admin123');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/settings", (req, res) => {
    try {
      const settings = db.prepare("SELECT * FROM settings").all();
      const settingsMap = settings.reduce((acc: any, s: any) => {
        acc[s.key] = s.value;
        return acc;
      }, {});
      res.json(settingsMap);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", (req, res) => {
    try {
      const updates = req.body;
      const updateStmt = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
      const transaction = db.transaction((data) => {
        for (const [key, value] of Object.entries(data)) {
          updateStmt.run(key, value);
        }
      });
      transaction(updates);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.get("/api/business-lines", (req, res) => {
    try {
      const lines = db.prepare("SELECT * FROM business_lines ORDER BY sort_order ASC").all();
      res.json(lines);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch business lines" });
    }
  });

  app.get("/api/management", (req, res) => {
    try {
      const members = db.prepare("SELECT * FROM management ORDER BY sort_order ASC").all();
      res.json(members);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch management" });
    }
  });

  app.get("/api/timeline", (req, res) => {
    try {
      const items = db.prepare("SELECT * FROM timeline ORDER BY sort_order ASC").all();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch timeline" });
    }
  });

  app.get("/api/news", (req, res) => {
    try {
      const articles = db.prepare("SELECT * FROM news ORDER BY created_at DESC").all();
      res.json(articles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  app.get("/api/gallery", (req, res) => {
    try {
      const items = db.prepare("SELECT * FROM gallery ORDER BY sort_order ASC").all();
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch gallery" });
    }
  });

  app.post("/api/inquiries", (req, res) => {
    try {
      const { name, company, email, phone, subject, message } = req.body;
      db.prepare("INSERT INTO inquiries (name, company, email, phone, subject, message) VALUES (?, ?, ?, ?, ?, ?)").run(name, company, email, phone, subject, message);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to submit inquiry" });
    }
  });

  app.get("/api/inquiries", (req, res) => {
    try {
      const list = db.prepare("SELECT * FROM inquiries ORDER BY created_at DESC").all();
      res.json(list);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiries" });
    }
  });

  app.post("/api/login", (req, res) => {
    try {
      const { username, password } = req.body;
      const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
      if (user) {
        res.json({ success: true, token: "mock-token" });
      } else {
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Generic Delete for CMS
  const entities = ['business_lines', 'management', 'news', 'timeline', 'gallery'];
  entities.forEach(entity => {
    app.delete(`/api/${entity}/:id`, (req, res) => {
      try {
        db.prepare(`DELETE FROM ${entity} WHERE id = ?`).run(req.params.id);
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: `Failed to delete from ${entity}` });
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
