import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

const FALLBACK_CONFIG = {
  apiKey: "AIzaSyAIQLXEW3Nx-7jAvFbF2rewzSp2owgODa0",
  authDomain: "gen-lang-client-0023277448.firebaseapp.com",
  projectId: "gen-lang-client-0023277448",
  storageBucket: "gen-lang-client-0023277448.firebasestorage.app",
  messagingSenderId: "860387964883",
};
const DATABASE_ID = "ai-studio-android-gentlemu-e269cfc1-f1d7-452f-9451-48df438312fe";

const DEFAULT_SHOTS = [
  "./assets/hero.jpg",
  "./assets/shot_egypt.jpg",
  "./assets/shot_midnight.jpg",
  "./assets/shot_podcast.jpg",
];

const $ = (id) => document.getElementById(id);

function isSafeHttps(url) {
  try {
    const u = new URL(String(url || "").trim());
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

function showToast(msg) {
  const t = $("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 3200);
}

function renderGallery(urls) {
  const grid = $("galleryGrid");
  if (!grid) return;
  grid.textContent = "";
  const safeList = (Array.isArray(urls) ? urls : []).filter((u) => u.startsWith("./assets/") || isSafeHttps(u));
  const finalList = safeList.length ? safeList : DEFAULT_SHOTS;
  finalList.forEach((src, i) => {
    const card = document.createElement("div");
    card.className = "shot-card";
    const img = document.createElement("img");
    img.src = src;
    img.alt = "صورة من تطبيق GENTLE MUSIC #" + (i + 1);
    img.loading = "lazy";
    card.appendChild(img);
    card.onclick = () => {
      $("lightboxImg").src = src;
      $("lightbox").classList.remove("hidden");
    };
    grid.appendChild(card);
  });
}

function bindStaticUi() {
  const lb = $("lightbox");
  if (lb) lb.onclick = () => lb.classList.add("hidden");

  const shareBtn = $("shareBtn");
  if (shareBtn) {
    shareBtn.onclick = async () => {
      const shareData = {
        title: "GENTLE MUSIC DOWNLOAD",
        text: "نزّل آخر إصدار من تطبيق GENTLE MUSIC – جنتل ميوزك للأندرويد",
        url: window.location.href,
      };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch {}
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("تم نسخ رابط موقع التحميل ✓");
      } catch {
        showToast("انسخ الرابط من شريط العنوان للمشاركة");
      }
    };
  }
}

async function resolveConfig() {
  try {
    const r = await fetch("/__/firebase/init.json", { cache: "no-store" });
    if (r.ok) {
      const cfg = await r.json();
      if (cfg && cfg.apiKey && cfg.projectId) return cfg;
    }
  } catch {}
  return FALLBACK_CONFIG;
}

function applyRelease(data) {
  const d = data || {};
  const isLegalPage = Boolean($("legalBody"));
  if (isLegalPage) {
    const kind = document.body.dataset.legal;
    const text = kind === "privacy" ? d.privacyPolicyAr : d.termsAr;
    if (text && String(text).trim()) $("legalBody").textContent = String(text).trim();
    return;
  }

  if (d.appName) $("appNameHeading").textContent = String(d.appName);
  $("metaVersion").textContent = d.appVersion ? String(d.appVersion) : "1.0";
  $("metaSize").textContent = d.apkSizeText ? String(d.apkSizeText) : "قريبًا";
  $("metaDate").textContent = d.apkUpdatedDate ? String(d.apkUpdatedDate) : "—";
  if (d.releaseNotes && String(d.releaseNotes).trim()) {
    $("releaseNotesText").textContent = String(d.releaseNotes).trim();
  }

  const DRIVE_APK_URL = "https://drive.google.com/uc?export=download&id=1pX4-LrYMyPF7TsbEFq-L4MmpjL7I6hg7";
  const configuredApkUrl = String(d.apkUrl || "").trim();
  const apkUrl = configuredApkUrl || DRIVE_APK_URL;
  const canDownload = isSafeHttps(apkUrl) && (d.published !== false || !configuredApkUrl);
  if (canDownload) {
    const btn = $("downloadBtn");
    btn.href = apkUrl;
    btn.textContent = "⬇️ تنزيل APK (v" + (d.appVersion || "1.0") + ")";
    btn.classList.remove("hidden");
    $("comingSoonBadge").classList.add("hidden");
    $("statusHint").textContent = "الملف جاهز للتنزيل المباشر دون تسجيل دخول — رابط آمن (HTTPS).";
  } else {
    $("downloadBtn").classList.add("hidden");
    $("downloadBtn").removeAttribute("href");
    $("comingSoonBadge").classList.remove("hidden");
    $("statusHint").textContent = "لم يُرفع ملف APK بعد. بمجرد نشره من لوحة الإدارة سيتحول هذا الزر تلقائيًا إلى «تنزيل APK».";
  }

  renderGallery(d.appScreenshots);
}

async function boot() {
  bindStaticUi();
  if (!$("legalBody")) renderGallery(DEFAULT_SHOTS);
  const cfg = await resolveConfig();
  const app = initializeApp(cfg);
  const db = getFirestore(app, DATABASE_ID);
  onSnapshot(
    doc(db, "public_release", "latest"),
    (snap) => {
      if (snap.exists()) applyRelease(snap.data());
      else applyRelease(null);
    },
    () => applyRelease(null)
  );
}

boot();
