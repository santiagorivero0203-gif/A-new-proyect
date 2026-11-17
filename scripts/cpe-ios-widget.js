// ==============================================================================
// CPE WIDGET PRO PARA iOS (SCRIPTABLE)
// Calendario Semanal + Horario de Clases + Tareas y Evaluaciones en Tiempo Real
// ==============================================================================
// Instrucciones:
// 1. Copia el contenido de este archivo o impórtalo directamente en Scriptable (iOS).
// 2. Completa USER_EMAIL y USER_PASSWORD en CONFIG con tu cuenta del CPE.
// 3. Ejecuta una vez con ▶ para autenticar en el Keychain y añade el widget.
// ==============================================================================

const CONFIG = {
  SUPABASE_URL: "https://xydqycfqiffnrfqlwxav.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh5ZHF5Y2ZxaWZmbnJmcWx3eGF2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE4NTEyMjIsImV4cCI6MjEwNzQyNzIyMn0._PLCouCn-GkTvP0LVy6bSYVhmMJiKN7Mh2vTRV_WdRM",
  // Credenciales de tu cuenta en la web (se guardan en Keychain tras el primer uso)
  USER_EMAIL: "",
  USER_PASSWORD: "",
  // URL de tu web app para abrirla al tocar el widget
  APP_URL: "https://tu-app-cpe.vercel.app",
  CACHE_FILENAME: "cpe_widget_cache_v1.json",
  REFRESH_MINUTES: 30,
};

// Horario final oficial (Lunes a Viernes)
const WEEKLY_CLASSES = {
  LUNES: [
    { subject: "(3401) Principios Química I", startTime: "07:00", endTime: "09:00", room: "Aula 06", professor: "Araujo Mary" },
    { subject: "(8206) Matemática I", startTime: "13:00", endTime: "15:00", room: "Aula 08", professor: "González Guillermo" },
  ],
  MARTES: [
    { subject: "(2106) Física General I", startTime: "11:00", endTime: "13:00", room: "Aula 03", professor: "Alfaro Monger Gabriele" },
    { subject: "(8206) Matemática I", startTime: "13:00", endTime: "15:00", room: "Aula 08", professor: "González Guillermo" },
  ],
  MIERCOLES: [
    { subject: "(3401) Principios Química I", startTime: "07:00", endTime: "09:00", room: "Aula 06", professor: "Araujo Mary" },
    { subject: "(2106) Física General I", startTime: "11:00", endTime: "13:00", room: "Aula 03", professor: "Alfaro Monger Gabriele" },
    { subject: "(8206) Matemática I", startTime: "13:00", endTime: "15:00", room: "Aula 08", professor: "González Guillermo" },
  ],
  JUEVES: [
    { subject: "(2106) Física General I", startTime: "11:00", endTime: "13:00", room: "Aula 03", professor: "Alfaro Monger Gabriele" },
    { subject: "(8206) Matemática I", startTime: "13:00", endTime: "15:00", room: "Aula 08", professor: "González Guillermo" },
  ],
  VIERNES: [
    { subject: "(3401) Principios Química I", startTime: "07:00", endTime: "09:00", room: "Aula 06", professor: "Araujo Mary" },
    { subject: "(2106) Física General I", startTime: "11:00", endTime: "13:00", room: "Aula 02", professor: "Alfaro Monger Gabriele" },
  ],
  SABADO: [],
  DOMINGO: [],
};

// ==============================================================================
// PALETA ADAPTATIVA (MODO CLARO APPLE / MODO OSCURO OLED)
// ==============================================================================
const THEME = {
  bg: Color.dynamic(new Color("#FFFFFF"), new Color("#0B1120")),
  cardBg: Color.dynamic(new Color("#F8FAFC"), new Color("#131C31")),
  border: Color.dynamic(new Color("#E2E8F0"), new Color("#1E293B")),
  textPrimary: Color.dynamic(new Color("#0F172A"), new Color("#F8FAFC")),
  textSecondary: Color.dynamic(new Color("#64748B"), new Color("#94A3B8")),
  accent: Color.dynamic(new Color("#0F52BA"), new Color("#38BDF8")),
  accentSoft: Color.dynamic(new Color("#EFF6FF"), new Color("#0F2942")),
  urgent: new Color("#EF4444"),
  warning: new Color("#F59E0B"),
  success: new Color("#10B981"),
};

const DAY_KEYS = ["DOMINGO", "LUNES", "MARTES", "MIERCOLES", "JUEVES", "VIERNES", "SABADO"];
const DAY_SHORT = ["D", "L", "M", "X", "J", "V", "S"];

// ==============================================================================
// UTILIDADES DE FECHA Y CACHÉ OFFLINE
// ==============================================================================
function toIsoDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Lunes como primer día
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getRelativeDayLabel(isoDateStr) {
  if (!isoDateStr) return "";
  const match = String(isoDateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDateStr;

  const target = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "HOY";
  if (diffDays === 1) return "MAÑANA";
  if (diffDays < 0) return "VENCIDO";
  if (diffDays <= 7) return `En ${diffDays}d`;
  return `${match[3]}/${match[2]}`;
}

function saveCache(payload) {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), CONFIG.CACHE_FILENAME);
  fm.writeString(path, JSON.stringify({ updatedAt: Date.now(), payload }));
}

function loadCache() {
  const fm = FileManager.local();
  const path = fm.joinPath(fm.documentsDirectory(), CONFIG.CACHE_FILENAME);
  if (!fm.fileExists(path)) return null;
  try {
    return JSON.parse(fm.readString(path)).payload;
  } catch {
    return null;
  }
}

// ==============================================================================
// AUTENTICACIÓN Y CONSULTA REST A SUPABASE
// ==============================================================================
async function getSupabaseSession() {
  const KC_TOKEN = "cpe_sb_access_token";
  const KC_REFRESH = "cpe_sb_refresh_token";
  const KC_USER = "cpe_sb_user_id";

  if (Keychain.contains(KC_REFRESH)) {
    try {
      const req = new Request(`${CONFIG.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`);
      req.method = "POST";
      req.headers = {
        apikey: CONFIG.SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      };
      req.body = JSON.stringify({ refresh_token: Keychain.get(KC_REFRESH) });
      const res = await req.loadJSON();
      if (res.access_token && res.user?.id) {
        Keychain.set(KC_TOKEN, res.access_token);
        Keychain.set(KC_REFRESH, res.refresh_token);
        Keychain.set(KC_USER, res.user.id);
        return { token: res.access_token, userId: res.user.id };
      }
    } catch (_) {
      // Si falla refresh, reintenta login con email/password
    }
  }

  if (CONFIG.USER_EMAIL && CONFIG.USER_PASSWORD) {
    const req = new Request(`${CONFIG.SUPABASE_URL}/auth/v1/token?grant_type=password`);
    req.method = "POST";
    req.headers = {
      apikey: CONFIG.SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    };
    req.body = JSON.stringify({
      email: CONFIG.USER_EMAIL,
      password: CONFIG.USER_PASSWORD,
    });
    const res = await req.loadJSON();
    if (res.access_token && res.user?.id) {
      Keychain.set(KC_TOKEN, res.access_token);
      Keychain.set(KC_REFRESH, res.refresh_token);
      Keychain.set(KC_USER, res.user.id);
      return { token: res.access_token, userId: res.user.id };
    }
  }

  return null;
}

async function supabaseGet(table, query, token) {
  const req = new Request(`${CONFIG.SUPABASE_URL}/rest/v1/${table}?${query}`);
  req.headers = {
    apikey: CONFIG.SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token}`,
  };
  return await req.loadJSON();
}

async function fetchAcademicData() {
  const todayIso = toIsoDate(new Date());

  try {
    const session = await getSupabaseSession();
    if (!session) {
      throw new Error("Sin sesión configurada");
    }

    const [profileArr, events, tasks] = await Promise.all([
      supabaseGet("profiles", `id=eq.${session.userId}&select=full_name,streak_days`, session.token),
      supabaseGet(
        "events_and_deadlines",
        `user_id=eq.${session.userId}&event_date=gte.${todayIso}&order=event_date.asc&limit=8`,
        session.token
      ),
      supabaseGet(
        "user_tasks",
        `user_id=eq.${session.userId}&completed=eq.false&order=created_at.desc&limit=8`,
        session.token
      ),
    ]);

    const data = {
      userName: profileArr?.[0]?.full_name || "Estudiante",
      streakDays: profileArr?.[0]?.streak_days || 0,
      events: Array.isArray(events) ? events : [],
      tasks: Array.isArray(tasks) ? tasks : [],
      isOffline: false,
    };

    saveCache(data);
    return data;
  } catch (err) {
    const cached = loadCache();
    if (cached) {
      return { ...cached, isOffline: true };
    }

    // Sin datos ficticios: si no hay sesión o red, muestra listas vacías reales
    return {
      userName: "Sin conexión",
      streakDays: 0,
      isOffline: true,
      events: [],
      tasks: [],
    };
  }
}

// ==============================================================================
// COMPONENTES VISUALES DEL WIDGET
// ==============================================================================
function renderWeeklyStrip(parentStack, events, tasks) {
  const now = new Date();
  const todayIso = toIsoDate(now);
  const monday = getStartOfWeek(now);

  const activeDates = new Set();
  events.forEach((e) => e.event_date && activeDates.add(String(e.event_date).slice(0, 10)));
  tasks.forEach((t) => t.due_date && activeDates.add(String(t.due_date).slice(0, 10)));

  const strip = parentStack.addStack();
  strip.layoutHorizontally();
  strip.centerAlignContent();
  strip.backgroundColor = THEME.cardBg;
  strip.cornerRadius = 12;
  strip.setPadding(6, 8, 6, 8);

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const iso = toIsoDate(d);
    const isToday = iso === todayIso;
    const hasItems = activeDates.has(iso);

    const dayCol = strip.addStack();
    dayCol.layoutVertically();
    dayCol.centerAlignContent();
    if (isToday) {
      dayCol.backgroundColor = THEME.accent;
      dayCol.cornerRadius = 8;
      dayCol.setPadding(3, 6, 3, 6);
    } else {
      dayCol.setPadding(3, 4, 3, 4);
    }

    const lbl = dayCol.addText(DAY_SHORT[d.getDay()]);
    lbl.font = Font.boldSystemFont(9);
    lbl.textColor = isToday ? Color.white() : THEME.textSecondary;
    lbl.centerAlignText();

    const num = dayCol.addText(String(d.getDate()));
    num.font = Font.boldSystemFont(12);
    num.textColor = isToday ? Color.white() : THEME.textPrimary;
    num.centerAlignText();

    const dot = dayCol.addText(hasItems ? "•" : " ");
    dot.font = Font.boldSystemFont(9);
    dot.textColor = isToday ? Color.white() : THEME.warning;
    dot.centerAlignText();

    if (i < 6) strip.addSpacer();
  }
}

function addSectionHeader(widget, titleText, rightText = "") {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();

  const t = row.addText(titleText);
  t.font = Font.boldSystemFont(10);
  t.textColor = THEME.textSecondary;

  if (rightText) {
    row.addSpacer();
    const r = row.addText(rightText);
    r.font = Font.semiboldSystemFont(10);
    r.textColor = THEME.accent;
  }
}

async function buildWidget() {
  const data = await fetchAcademicData();
  const family = config.widgetFamily || "large";
  const now = new Date();
  const todayKey = DAY_KEYS[now.getDay()];
  const todayClasses = WEEKLY_CLASSES[todayKey] || [];

  const widget = new ListWidget();
  widget.backgroundColor = THEME.bg;
  widget.url = CONFIG.APP_URL;
  widget.setPadding(14, 14, 14, 14);

  const nextRefresh = new Date(Date.now() + CONFIG.REFRESH_MINUTES * 60 * 1000);
  widget.refreshAfterDate = nextRefresh;

  // 1. Cabecera
  const header = widget.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const monthFormatter = new DateFormatter();
  monthFormatter.locale = "es";
  monthFormatter.dateFormat = "EEEE d 'de' MMM";

  const dateLabel = header.addText(monthFormatter.string(now).toUpperCase());
  dateLabel.font = Font.boldSystemFont(11);
  dateLabel.textColor = THEME.accent;

  header.addSpacer();

  const statusText = data.isOffline ? "⚡ Caché" : `🔥 ${data.streakDays}d`;
  const badge = header.addText(statusText);
  badge.font = Font.semiboldSystemFont(10);
  badge.textColor = THEME.textSecondary;

  widget.addSpacer(8);

  // 2. Tira de Calendario Semanal (en Mediano y Grande)
  if (family !== "small") {
    renderWeeklyStrip(widget, data.events, data.tasks);
    widget.addSpacer(10);
  }

  // 3. Horario de Clases de Hoy
  addSectionHeader(widget, `CLASES DE HOY (${todayKey})`, `${todayClasses.length} bloques`);
  widget.addSpacer(4);

  const maxClasses = family === "large" ? 3 : family === "medium" ? 2 : 1;
  if (todayClasses.length === 0) {
    const empty = widget.addText("Día libre de clases regulares ✨");
    empty.font = Font.systemFont(11);
    empty.textColor = THEME.textSecondary;
  } else {
    todayClasses.slice(0, maxClasses).forEach((cls) => {
      const row = widget.addStack();
      row.layoutHorizontally();
      row.centerAlignContent();

      const time = row.addText(`${cls.startTime}-${cls.endTime} `);
      time.font = Font.regularMonospacedSystemFont
        ? Font.regularMonospacedSystemFont(10)
        : Font.systemFont(10);
      time.textColor = THEME.accent;

      const subj = row.addText(cls.subject);
      subj.font = Font.semiboldSystemFont(11);
      subj.textColor = THEME.textPrimary;
      subj.lineLimit = 1;

      row.addSpacer();

      const room = row.addText(cls.room || "");
      room.font = Font.systemFont(10);
      room.textColor = THEME.textSecondary;
      room.lineLimit = 1;

      widget.addSpacer(3);
    });
  }

  // 4. Tareas y Evaluaciones Próximas
  if (family === "large" || family === "medium") {
    widget.addSpacer(8);
    const combinedItems = [
      ...data.events.map((e) => ({
        title: `[${e.event_type}] ${e.title}`,
        subject: e.subject,
        date: e.event_date,
        badge: e.weight_percentage ? `${e.weight_percentage}%` : getRelativeDayLabel(e.event_date),
        isUrgent: getRelativeDayLabel(e.event_date) === "HOY" || getRelativeDayLabel(e.event_date) === "MAÑANA",
      })),
      ...data.tasks.map((t) => ({
        title: t.title,
        subject: t.subject,
        date: t.due_date,
        badge: t.priority === "ALTA" ? "ALTA" : getRelativeDayLabel(t.due_date),
        isUrgent: t.priority === "ALTA",
      })),
    ];

    addSectionHeader(widget, "TAREAS Y ENTREGAS", `${combinedItems.length} pendientes`);
    widget.addSpacer(4);

    const maxItems = family === "large" ? 4 : 2;
    if (combinedItems.length === 0) {
      const ok = widget.addText("Sin tareas ni evaluaciones pendientes 🎉");
      ok.font = Font.systemFont(11);
      ok.textColor = THEME.success;
    } else {
      combinedItems.slice(0, maxItems).forEach((item) => {
        const row = widget.addStack();
        row.layoutHorizontally();
        row.centerAlignContent();

        const bullet = row.addText("● ");
        bullet.font = Font.systemFont(8);
        bullet.textColor = item.isUrgent ? THEME.urgent : THEME.warning;

        const title = row.addText(item.title);
        title.font = Font.mediumSystemFont(11);
        title.textColor = THEME.textPrimary;
        title.lineLimit = 1;

        row.addSpacer();

        const tag = row.addText(item.badge || "");
        tag.font = Font.boldSystemFont(9);
        tag.textColor = item.isUrgent ? THEME.urgent : THEME.textSecondary;

        widget.addSpacer(3);
      });
    }
  }

  widget.addSpacer();
  return widget;
}

const widget = await buildWidget();
if (config.runsInWidget) {
  Scriptable.setWidget(widget);
} else {
  await widget.presentLarge();
}
Scriptable.complete();

