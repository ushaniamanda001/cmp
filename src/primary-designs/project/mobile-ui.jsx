/* EduPath Mobile — shared UI primitives.
   Loaded after React + Babel; depends on lucide. */

const { useState, useEffect, useRef, useMemo } = React;

/* ── Icon: lucide ────────────────────────────────────────────────── */
const Icon = ({ name, size = 18, color, strokeWidth = 2, style }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (window.lucide && ref.current) {
      ref.current.innerHTML = "";
      const i = document.createElement("i");
      i.setAttribute("data-lucide", name);
      ref.current.appendChild(i);
      window.lucide.createIcons({
        attrs: { width: size, height: size, "stroke-width": strokeWidth, color: color || "currentColor" }
      });
    }
  }, [name, size, color, strokeWidth]);
  return (
    <span ref={ref} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: size, height: size, lineHeight: 0, ...style }} />
  );
};

/* ── Logo mark ───────────────────────────────────────────────────── */
const LogoMark = ({ size = 32, dark = true }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} aria-label="EduPath">
    <rect width="48" height="48" rx={size > 28 ? 12 : 10} fill={dark ? "#152A24" : "#fff"} />
    <g transform="translate(8,12)" fill="#BCE955">
      <path d="M16 0 L32 6 L16 12 L0 6 Z"></path>
      <path d="M6 9 L6 16 C6 19 10 21 16 21 C22 21 26 19 26 16 L26 9 L16 13 Z"></path>
    </g>
  </svg>
);

const LogoLockup = ({ height = 22, reversed = false }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, height }}>
    <LogoMark size={height + 6} dark />
    <span style={{
      fontFamily: "Figtree, system-ui, sans-serif",
      fontSize: height * 0.85,
      fontWeight: 700,
      letterSpacing: "-0.01em",
      color: reversed ? "#fff" : "#152A24"
    }}>EduPath</span>
  </span>
);

/* ── Button ──────────────────────────────────────────────────────── */
const Button = ({ children, variant = "primary", size, block, icon, iconAfter, onClick, style, type = "button" }) => {
  const cls = ["btn", `btn--${variant}`, size && `btn--${size}`, block && "btn--block"].filter(Boolean).join(" ");
  return (
    <button type={type} className={cls} onClick={onClick} style={style}>
      {icon && <Icon name={icon} size={size === "sm" ? 14 : 16} />}
      {children}
      {iconAfter && <Icon name={iconAfter} size={size === "sm" ? 14 : 16} />}
    </button>
  );
};

const IconButton = ({ name, onClick, size = 20, style, label }) => (
  <button className="btn btn--ghost btn--icon" onClick={onClick} aria-label={label} style={style}>
    <Icon name={name} size={size} />
  </button>
);

/* ── App bar ─────────────────────────────────────────────────────── */
const AppBar = ({ title, back, onBack, right, dark, transparent }) => (
  <div className={"appbar" + (dark ? " dark-bg" : "") + (transparent ? " transparent" : "")}
       style={transparent ? { background: "transparent" } : null}>
    {back && (
      <button className="ab-back" onClick={onBack} aria-label="Back">
        <Icon name="arrow-left" size={20} />
      </button>
    )}
    <span className="ab-title">{title}</span>
    <div style={{ display: "flex", gap: 4 }}>{right}</div>
  </div>
);

/* ── Avatar ──────────────────────────────────────────────────────── */
const Avatar = ({ name, size = 36, src, accent }) => {
  const initials = (name || "U").split(" ").map(s => s[0]).slice(0,2).join("").toUpperCase();
  const fontSize = Math.round(size * 0.40);
  if (src) {
    return <img src={src} alt={name} style={{ width: size, height: size, borderRadius: 9999, objectFit: "cover" }} />;
  }
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize, background: accent || "#BCE955" }}>
      {initials}
    </div>
  );
};

/* ── Course cover (no images — gradient block + emblem) ──────────── */
const COURSE_KIND = {
  math: { cls: "cover--math",  emblem: "calculator" },
  sci:  { cls: "cover--sci",   emblem: "flask-conical" },
  lit:  { cls: "cover--lit",   emblem: "book-open" },
  soc:  { cls: "cover--soc",   emblem: "landmark" },
  code: { cls: "cover--code",  emblem: "code-2" },
  biz:  { cls: "cover--biz",   emblem: "briefcase" }
};

const CourseCover = ({ kind = "math", emblem, size = 64, big = false, tag }) => {
  const k = COURSE_KIND[kind] || COURSE_KIND.math;
  return (
    <div className={"cover " + k.cls} style={{ width: big ? "auto" : size, height: big ? 110 : size }}>
      <Icon name={emblem || k.emblem} size={big ? 56 : Math.round(size * 0.42)} strokeWidth={1.4} style={{ color: "rgba(188,233,85,0.55)" }} />
      {tag && (
        <span style={{
          position: "absolute", top: 10, left: 10,
          fontSize: 10, fontWeight: 600, letterSpacing: "0.03em",
          color: "#152A24", background: "#BCE955",
          padding: "3px 8px", borderRadius: 9999, zIndex: 2
        }}>{tag}</span>
      )}
    </div>
  );
};

/* ── Course Card (cover-led) ─────────────────────────────────────── */
const CourseCard = ({ course, onClick, showProgress = true }) => (
  <article className="course-card" onClick={() => onClick && onClick(course)}>
    <CourseCover kind={course.kind} emblem={course.emblem} big tag={course.tag} />
    <div className="body">
      <div className="meta">
        <span><Icon name="clock" size={11} />{course.time}</span>
        <span><Icon name="layers" size={11} />{course.lessons}</span>
      </div>
      <div className="title">{course.title}</div>
      {showProgress && course.progress !== undefined && course.progress > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
          <div className="progress" style={{ flex: 1 }}><i style={{ width: course.progress + "%" }} /></div>
          <span style={{ fontSize: 11, fontWeight: 600, color: "#41574A", fontFamily: "var(--font-mono)" }}>{course.progress}%</span>
        </div>
      )}
    </div>
  </article>
);

/* ── Course Row (compact) ────────────────────────────────────────── */
const CourseRow = ({ course, onClick }) => (
  <div className="course-row" onClick={() => onClick && onClick(course)}>
    <CourseCover kind={course.kind} size={64} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div className="meta" style={{ marginBottom: 4 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="clock" size={11} />{course.time}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="layers" size={11} />{course.lessons}</span>
      </div>
      <h4 style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{course.title}</h4>
      {course.progress !== undefined && course.progress > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <div className="progress" style={{ flex: 1 }}><i style={{ width: course.progress + "%" }} /></div>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: "#41574A", fontFamily: "var(--font-mono)", flexShrink: 0 }}>{course.progress}%</span>
        </div>
      )}
    </div>
    <Icon name="chevron-right" size={18} style={{ color: "#A0ACA6" }} />
  </div>
);

/* ── Streak Ring ─────────────────────────────────────────────────── */
const StreakRing = ({ value, max = 7, size = 56, strokeW = 5, label = "DAYS", dark }) => {
  const radius = (size - strokeW) / 2;
  const circ = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  return (
    <div className="streak-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={radius} fill="none"
                stroke={dark ? "rgba(255,255,255,0.12)" : "#EEF1EF"} strokeWidth={strokeW} />
        <circle cx={size/2} cy={size/2} r={radius} fill="none"
                stroke="#BCE955" strokeWidth={strokeW}
                strokeLinecap="round"
                strokeDasharray={`${circ * pct} ${circ}`}
                style={{ transition: "stroke-dasharray 600ms cubic-bezier(0.4,0,0.2,1)" }} />
      </svg>
      <div className="label" style={{ color: dark ? "#fff" : "#152A24" }}>
        {value}
        <small style={{ color: dark ? "rgba(255,255,255,0.55)" : "#41574A" }}>{label}</small>
      </div>
    </div>
  );
};

/* ── Tabbar (bottom nav) ─────────────────────────────────────────── */
const Tabbar = ({ active, onChange, badges = {} }) => {
  const tabs = [
    { id: "home",       label: "Home",        ico: "home" },
    { id: "catalog",    label: "Browse",      ico: "compass" },
    { id: "mycourses",  label: "Learning",    ico: "book-open" },
    { id: "notifs",     label: "Inbox",       ico: "bell" },
    { id: "profile",    label: "Profile",     ico: "user" }
  ];
  return (
    <nav className="tabbar">
      {tabs.map(t => (
        <button key={t.id} className={"tab" + (active === t.id ? " active" : "")} onClick={() => onChange(t.id)}>
          <span className="pill">
            <Icon name={t.ico} size={18} />
            {badges[t.id] && <span className="badge">{badges[t.id]}</span>}
          </span>
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
};

/* ── Mini player ─────────────────────────────────────────────────── */
const MiniPlayer = ({ active, onPlay, onOpen, onClose }) => {
  if (!active) return null;
  return (
    <div className="miniplayer" onClick={onOpen}>
      <div className="mp-thumb cover cover--math">
        <Icon name="calculator" size={20} style={{ color: "rgba(188,233,85,0.55)" }} />
      </div>
      <div className="mp-info">
        <div className="mp-tag">Continue · Lesson 8</div>
        <div className="mp-title">Algebra: Linear Equations</div>
        <div className="mp-progress"><i style={{ width: "65%" }} /></div>
      </div>
      <button className="mp-play" onClick={(e) => { e.stopPropagation(); onPlay && onPlay(); }}>
        <Icon name="play" size={16} style={{ marginLeft: 1 }} />
      </button>
    </div>
  );
};

/* ── Eyebrow ─────────────────────────────────────────────────────── */
const Eyebrow = ({ children, dark }) => (
  <span className={"eyebrow-pill" + (dark ? " eyebrow-pill--dark" : "")}>{children}</span>
);

/* ── Section header ──────────────────────────────────────────────── */
const SectionHeader = ({ title, action, onAction }) => (
  <div className="section-h">
    <h3>{title}</h3>
    {action && (
      <button className="view-all" onClick={onAction}>
        {action} <Icon name="arrow-right" size={13} />
      </button>
    )}
  </div>
);

/* ── Pull-to-refresh hook ────────────────────────────────────────── */
const usePullToRefresh = (onRefresh) => {
  const [pulling, setPulling] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const ref = useRef(null);

  const onTouchStart = (e) => {
    if (ref.current && ref.current.scrollTop === 0) {
      startY.current = e.touches[0].clientY;
    } else {
      startY.current = 0;
    }
  };
  const onTouchMove = (e) => {
    if (!startY.current || refreshing) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 60) setPulling(true);
  };
  const onTouchEnd = () => {
    if (pulling && !refreshing) {
      setRefreshing(true);
      setPulling(false);
      setTimeout(() => {
        setRefreshing(false);
        onRefresh && onRefresh();
      }, 1200);
    } else {
      setPulling(false);
    }
    startY.current = 0;
  };

  // Manual refresh trigger (button) for non-touch testing
  const trigger = () => {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return { ref, pulling, refreshing, onTouchStart, onTouchMove, onTouchEnd, trigger };
};

const PullToRefreshIndicator = ({ visible, refreshing }) => (
  <div className={"ptr" + ((visible || refreshing) ? " visible" : "") + (refreshing ? " refreshing" : "")}>
    <div className="ptr-circle">
      <Icon name={refreshing ? "loader-2" : "arrow-down"} size={18} />
    </div>
  </div>
);

/* ── Lesson-complete celebration ─────────────────────────────────── */
const Celebration = ({ open, onClose, lessonTitle = "Lesson complete" }) => {
  if (!open) return null;
  // Generate confetti pieces
  const confetti = useMemo(() => Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const dist = 120 + Math.random() * 80;
    const colors = ["#BCE955", "#A8D43D", "#152A24", "#3DB55F", "#fff"];
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      delay: Math.random() * 200,
      color: colors[i % colors.length]
    };
  }), []);
  return (
    <div className="celebrate" onClick={onClose}>
      <div className="confetti">
        {confetti.map((c, i) => (
          <span key={i} style={{
            background: c.color,
            "--dx": c.dx + "px",
            "--dy": c.dy + "px",
            animationDelay: c.delay + "ms"
          }} />
        ))}
      </div>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <div className="ring">
          <Icon name="check" size={40} strokeWidth={3} />
        </div>
        <Eyebrow>Lesson complete</Eyebrow>
        <h2 style={{ marginTop: 12 }}>Nicely done.</h2>
        <p>You finished <b style={{ color: "#152A24" }}>{lessonTitle}</b>. Your streak just hit <b style={{ color: "#152A24" }}>5 days</b>.</p>
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <Button variant="secondary" size="sm" block onClick={onClose}>Back</Button>
          <Button variant="primary" size="sm" block iconAfter="arrow-right" onClick={onClose}>Next lesson</Button>
        </div>
      </div>
    </div>
  );
};

/* ── List Row ────────────────────────────────────────────────────── */
const ListRow = ({ icon, title, sub, right, onClick, danger }) => (
  <div className="list-row" onClick={onClick}>
    <div className="li-ico" style={danger ? { background: "#FEF2F2", color: "#DC2626" } : null}>
      <Icon name={icon} size={16} />
    </div>
    <div className="li-text">
      <div className="li-title" style={danger ? { color: "#DC2626" } : null}>{title}</div>
      {sub && <div className="li-sub">{sub}</div>}
    </div>
    {right || <Icon name="chevron-right" size={18} style={{ color: "#A0ACA6" }} />}
  </div>
);

const Switch = ({ on, onChange }) => (
  <span className={"switch" + (on ? " on" : "")} onClick={(e) => { e.stopPropagation(); onChange(!on); }} />
);

Object.assign(window, {
  Icon, LogoMark, LogoLockup,
  Button, IconButton, AppBar,
  Avatar, CourseCover, CourseCard, CourseRow,
  StreakRing, Tabbar, MiniPlayer,
  Eyebrow, SectionHeader,
  usePullToRefresh, PullToRefreshIndicator,
  Celebration, ListRow, Switch
});
