/* EduPath Mobile — auth & discovery screens.
   Onboarding, Sign In, Home/Dashboard, Catalog, Search, Course Detail. */

/* ─────────────────────────────────────────────────────────────────
   ONBOARDING — three-step carousel, dark hero with lime highlight
   ───────────────────────────────────────────────────────────────── */
const ONB_SLIDES = [
  {
    eyebrow: "Welcome to EduPath",
    h: <>Learn at your <span className="accent-word">own pace</span></>,
    p: "A structured online learning portal built for working professionals. Watch expert video lessons whenever you have the time, on whatever device you have.",
    art: "calculator"
  },
  {
    eyebrow: "Built for the long run",
    h: <>Track every <span className="accent-word">step you take</span></>,
    p: "Progress is saved automatically across lessons, courses and devices. See exactly where you left off — and where to go next.",
    art: "trending-up"
  },
  {
    eyebrow: "Real expert instructors",
    h: <>Lessons from <span className="accent-word">people who've taught</span></>,
    p: "Every course is built by an instructor with classroom experience. No AI-generated filler, no generic templates.",
    art: "users"
  }
];

const Onboarding = ({ onFinish }) => {
  const [i, setI] = useState(0);
  const last = i === ONB_SLIDES.length - 1;
  const slide = ONB_SLIDES[i];
  return (
    <div className="onb">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <LogoLockup height={20} reversed />
        <button className="btn btn--ghost btn--sm" style={{ color: "rgba(255,255,255,0.65)" }} onClick={onFinish}>Skip</button>
      </div>

      <div className="onb-art">
        <div className="onb-card" style={{ width: "100%", aspectRatio: "1/1", maxHeight: 380 }}>
          {/* Decorative composition */}
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(circle at 70% 30%, rgba(188,233,85,0.18), transparent 55%), radial-gradient(circle at 30% 80%, rgba(188,233,85,0.08), transparent 55%)"
          }} />
          {/* Floating mini cards */}
          <div style={{ position: "relative", width: "100%", height: "100%" }}>
            <div style={{
              position: "absolute", top: 18, left: 18,
              background: "rgba(255,255,255,0.94)", color: "#152A24",
              padding: "8px 12px", borderRadius: 12,
              display: "flex", alignItems: "center", gap: 8,
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)"
            }}>
              <span style={{ width: 28, height: 28, borderRadius: 8, background: "#EEF1EF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={slide.art} size={16} />
              </span>
              <div>
                <div style={{ fontSize: 9, fontWeight: 600, color: "#A0ACA6", letterSpacing: "0.04em", textTransform: "uppercase" }}>Lesson</div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>Linear equations</div>
              </div>
            </div>

            <div style={{
              position: "absolute", bottom: 36, right: 18,
              background: "#BCE955", color: "#152A24",
              padding: "10px 14px", borderRadius: 14,
              display: "flex", alignItems: "center", gap: 10,
              boxShadow: "0 8px 24px rgba(0,0,0,0.18)"
            }}>
              <Icon name="check" size={18} strokeWidth={3} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 700 }}>Lesson 8 complete</div>
                <div style={{ fontSize: 10, opacity: 0.7 }}>+1 day streak</div>
              </div>
            </div>

            {/* Center emblem */}
            <div style={{
              position: "absolute", inset: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "rgba(188,233,85,0.6)"
            }}>
              <Icon name={slide.art} size={120} strokeWidth={1.1} />
            </div>

            {/* Streak ring decoration */}
            <div style={{ position: "absolute", bottom: 18, left: 22 }}>
              <StreakRing value={5} max={7} dark size={62} strokeW={5} />
            </div>
          </div>
        </div>
      </div>

      <div className="onb-content">
        <Eyebrow dark>{slide.eyebrow}</Eyebrow>
        <h1 style={{ marginTop: 14 }}>{slide.h}</h1>
        <p>{slide.p}</p>
        <div className="dots">
          {ONB_SLIDES.map((_, n) => <i key={n} className={n === i ? "active" : ""} />)}
        </div>
        <div className="onb-actions">
          {i > 0 && (
            <Button variant="secondary" size="lg" onClick={() => setI(i - 1)}
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.16)", color: "#fff", flex: 0 }}
              icon="arrow-left">Back</Button>
          )}
          <Button variant="primary" size="lg" block iconAfter="arrow-right"
            onClick={() => last ? onFinish() : setI(i + 1)}>
            {last ? "Get started" : "Continue"}
          </Button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   SIGN IN — email + password, dark above the fold
   ───────────────────────────────────────────────────────────────── */
const SignIn = ({ onSignIn, onBack }) => {
  const [email, setEmail] = useState("anjali.silva@futurecx.com");
  const [pwd, setPwd] = useState("•••••••••");
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--color-page-bg)" }}>
      {/* Dark top */}
      <div style={{ background: "var(--color-primary)", color: "#fff", padding: "16px 20px 28px", borderBottomLeftRadius: 28, borderBottomRightRadius: 28, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 260, height: 260, borderRadius: 9999, background: "rgba(188,233,85,0.06)", right: -100, top: -120 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 28 }}>
          <button className="ab-back" onClick={onBack} style={{ color: "#fff" }}>
            <Icon name="arrow-left" size={20} />
          </button>
          <LogoLockup height={20} reversed />
        </div>
        <Eyebrow dark>Sign in</Eyebrow>
        <h1 style={{ marginTop: 12, color: "#fff" }}>Welcome back. <br /><span className="accent-word">Pick up where you left off.</span></h1>
        <p style={{ color: "rgba(255,255,255,0.65)", marginTop: 8, fontSize: 14 }}>Enter your credentials to continue your learning.</p>
      </div>

      {/* Form */}
      <div style={{ padding: "24px 20px", flex: 1, overflow: "auto" }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-body-green)", marginBottom: 6 }}>Email address</label>
        <div style={{ position: "relative", marginBottom: 16 }}>
          <Icon name="mail" size={16} style={{ position: "absolute", top: 16, left: 14, color: "var(--color-muted)" }} />
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: 40 }} />
        </div>

        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--color-body-green)", marginBottom: 6 }}>Password</label>
        <div style={{ position: "relative", marginBottom: 16 }}>
          <Icon name="lock" size={16} style={{ position: "absolute", top: 16, left: 14, color: "var(--color-muted)" }} />
          <input className="input" type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} style={{ paddingLeft: 40 }} />
          <button style={{ position: "absolute", top: 12, right: 8, background: "transparent", border: "none", padding: 8, color: "var(--color-muted)", cursor: "pointer" }}>
            <Icon name="eye" size={16} />
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--color-body-green)", fontWeight: 500 }}>
            <span style={{ width: 18, height: 18, borderRadius: 5, background: "#BCE955", display: "flex", alignItems: "center", justifyContent: "center", color: "#152A24" }}>
              <Icon name="check" size={12} strokeWidth={3} />
            </span>
            Keep me signed in
          </label>
          <a href="#" style={{ fontSize: 13, color: "var(--color-primary)", fontWeight: 600, textDecoration: "none" }}>Forgot?</a>
        </div>

        <Button variant="primary" size="lg" block iconAfter="arrow-right" onClick={onSignIn}>Sign in</Button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0", color: "var(--color-muted)" }}>
          <span style={{ flex: 1, height: 1, background: "var(--color-stroke)" }} />
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>Or</span>
          <span style={{ flex: 1, height: 1, background: "var(--color-stroke)" }} />
        </div>

        <Button variant="secondary" size="lg" block onClick={onSignIn}
          icon="chrome">Continue with Google</Button>

        <div style={{ textAlign: "center", marginTop: 28, fontSize: 13, color: "var(--color-body-green)" }}>
          New here? <a href="#" style={{ color: "var(--color-primary)", fontWeight: 700, textDecoration: "none" }} onClick={(e) => { e.preventDefault(); onSignIn(); }}>Create an account</a>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   HOME / DASHBOARD
   ───────────────────────────────────────────────────────────────── */
const Home = ({ user, onContinue, onCourse, onNav, onSearch }) => {
  const ptr = usePullToRefresh();
  const inProgress = COURSES.filter(c => c.progress > 0);
  const recommended = COURSES.filter(c => c.progress === 0).slice(0, 4);

  return (
    <div className="screen"
         ref={ptr.ref}
         onTouchStart={ptr.onTouchStart}
         onTouchMove={ptr.onTouchMove}
         onTouchEnd={ptr.onTouchEnd}>
      <PullToRefreshIndicator visible={ptr.pulling} refreshing={ptr.refreshing} />

      {/* HERO HEADER — dark green */}
      <div style={{ background: "var(--color-primary)", color: "#fff", padding: "12px 16px 22px", borderBottomLeftRadius: 24, borderBottomRightRadius: 24, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 220, height: 220, borderRadius: 9999, background: "rgba(188,233,85,0.06)", right: -90, top: -90 }} />

        <div className="appbar" style={{ background: "transparent", color: "#fff", padding: 0, height: 48 }}>
          <LogoLockup height={20} reversed />
          <span style={{ flex: 1 }} />
          <button className="ab-icon" onClick={ptr.trigger} aria-label="Refresh"><Icon name="refresh-cw" size={18} /></button>
          <button className="ab-icon" onClick={() => onNav("notifs")} aria-label="Notifications">
            <Icon name="bell" size={20} />
            <span style={{ position: "absolute", top: 8, right: 9, width: 8, height: 8, borderRadius: 9999, background: "#BCE955" }} />
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
          <Avatar name={user.name} size={44} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", fontWeight: 500 }}>Hi {user.name.split(" ")[0]} 👋</div>
            <h1 style={{ color: "#fff", fontSize: 22, lineHeight: 1.2, marginTop: 2 }}>Let's keep <span className="accent-word">going.</span></h1>
          </div>
          <StreakRing value={user.stats.streak} max={7} size={56} strokeW={5} dark />
        </div>

        {/* Search */}
        <div className="search-bar" style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)", marginTop: 16 }}
             onClick={onSearch}>
          <Icon name="search" size={16} />
          <span style={{ flex: 1, fontSize: 13.5 }}>Search courses, lessons, instructors…</span>
          <Icon name="sliders-horizontal" size={15} />
        </div>
      </div>

      <div className="scroll-pad-mini">
        {/* CONTINUE LEARNING — featured card */}
        <div style={{ padding: "20px 16px 0" }}>
          <div className="card" style={{ overflow: "hidden", padding: 0, background: "var(--color-primary)", border: "none" }}>
            <div style={{ position: "relative", padding: "16px 16px 14px", color: "#fff" }}>
              <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 90% 0%, rgba(188,233,85,0.10), transparent 55%)" }} />
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, position: "relative" }}>
                <div className="cover cover--math" style={{ width: 72, height: 72, borderRadius: 12, flexShrink: 0 }}>
                  <Icon name="calculator" size={32} strokeWidth={1.4} style={{ color: "rgba(188,233,85,0.65)" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 10.5, color: "var(--color-accent)", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>Continue · Lesson 8</div>
                  <div style={{ fontFamily: "var(--font-heading)", fontSize: 16, fontWeight: 600, color: "#fff", marginTop: 4, lineHeight: 1.3 }}>Algebra: Linear Equations</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>Mathematics Foundations · 26 min</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, position: "relative" }}>
                <div className="progress progress--dark" style={{ flex: 1 }}><i style={{ width: "65%" }} /></div>
                <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", fontWeight: 600, color: "var(--color-accent)" }}>65%</span>
                <button className="btn btn--primary btn--sm" onClick={onContinue} style={{ paddingLeft: 14, paddingRight: 14 }}>
                  <Icon name="play" size={13} style={{ marginLeft: 1 }} />
                  Resume
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div style={{ padding: "16px 16px 0" }}>
          <div className="stat-row">
            <div className="stat-card"><div className="num">{user.stats.enrolled}</div><div className="lbl">Enrolled</div></div>
            <div className="stat-card"><div className="num">{user.stats.completed}</div><div className="lbl">Completed</div></div>
            <div className="stat-card"><div className="num">{user.stats.hours}<span style={{ fontSize: 13, color: "var(--color-muted)" }}>h</span></div><div className="lbl">Watched</div></div>
          </div>
        </div>

        {/* IN PROGRESS */}
        <SectionHeader title="In progress" action="View all" onAction={() => onNav("mycourses")} />
        <div style={{ display: "flex", gap: 12, padding: "0 16px", overflowX: "auto", scrollbarWidth: "none" }}>
          {inProgress.map(c => (
            <div key={c.id} style={{ minWidth: 220, flexShrink: 0 }}>
              <CourseCard course={c} onClick={onCourse} />
            </div>
          ))}
        </div>

        {/* RECOMMENDED */}
        <SectionHeader title="Recommended for you" action="Browse all" onAction={() => onNav("catalog")} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 16px" }}>
          {recommended.slice(0, 3).map(c => (
            <CourseRow key={c.id} course={c} onClick={onCourse} />
          ))}
        </div>

        {/* WHAT'S NEW */}
        <SectionHeader title="What's new this week" />
        <div style={{ padding: "0 16px" }}>
          <div className="card" style={{ padding: 16, display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--color-light-gray)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="sparkles" size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ marginBottom: 2 }}>2 new lessons in Mathematics</h4>
              <p style={{ fontSize: 12 }}>Sequences, and Word problems with linear equations.</p>
            </div>
            <Icon name="chevron-right" size={18} style={{ color: "var(--color-muted)" }} />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   CATALOG / BROWSE
   ───────────────────────────────────────────────────────────────── */
const CATEGORIES = [
  { id: "all", label: "All", ico: "layout-grid" },
  { id: "math", label: "Math", ico: "calculator" },
  { id: "sci", label: "Science", ico: "flask-conical" },
  { id: "lit", label: "Language", ico: "book-open" },
  { id: "soc", label: "Social", ico: "landmark" },
  { id: "code", label: "Tech", ico: "code-2" },
  { id: "biz", label: "Business", ico: "briefcase" }
];

const Catalog = ({ onCourse, onSearch }) => {
  const [cat, setCat] = useState("all");
  const filtered = cat === "all" ? COURSES : COURSES.filter(c => c.kind === cat);

  return (
    <div className="screen">
      <AppBar title="Browse courses" right={
        <IconButton name="search" onClick={onSearch} label="Search" />
      } />

      <div style={{ padding: "0 16px 12px" }}>
        <div className="search-bar" onClick={onSearch}>
          <Icon name="search" size={16} />
          <span style={{ flex: 1, fontSize: 13.5 }}>Search courses…</span>
        </div>
      </div>

      <div className="chip-row">
        {CATEGORIES.map(c => (
          <button key={c.id} className={"chip" + (cat === c.id ? " active" : "")} onClick={() => setCat(c.id)}>
            <Icon name={c.ico} size={14} />
            {c.label}
          </button>
        ))}
      </div>

      <div className="scroll-pad-mini" style={{ marginTop: 16 }}>
        {/* Featured banner */}
        <div style={{ padding: "0 16px 16px" }}>
          <div className="hero-dark" style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ flex: 1, position: "relative", zIndex: 1 }}>
              <Eyebrow dark>Featured this month</Eyebrow>
              <h2 style={{ color: "#fff", marginTop: 10, marginBottom: 6 }}>Build a stronger <span className="accent-word">foundation</span></h2>
              <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 12.5, marginBottom: 12 }}>The 4-course bundle most enrolled learners pick to start.</p>
              <Button size="sm" variant="primary" iconAfter="arrow-right">Explore bundle</Button>
            </div>
            <div style={{ position: "relative", zIndex: 1, flexShrink: 0 }}>
              <Icon name="trophy" size={64} strokeWidth={1.2} style={{ color: "rgba(188,233,85,0.55)" }} />
            </div>
          </div>
        </div>

        <SectionHeader title={cat === "all" ? "All courses" : CATEGORIES.find(c => c.id === cat).label + " courses"} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "0 16px" }}>
          {filtered.map(c => (
            <CourseCard key={c.id} course={c} onClick={onCourse} showProgress={false} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="empty">
            <div className="empty-ico"><Icon name="search-x" size={28} /></div>
            <h3>No courses in this category yet</h3>
            <p>Check back soon — new content arrives every month.</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   SEARCH
   ───────────────────────────────────────────────────────────────── */
const Search = ({ onBack, onCourse }) => {
  const [q, setQ] = useState("");
  const recents = ["linear equations", "states of matter", "essay writing"];
  const trending = ["Mathematics", "Statistics", "Communication", "Programming"];
  const results = q.trim() ? COURSES.filter(c => (c.title + " " + c.short + " " + c.tag).toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <div className="screen">
      <div className="appbar">
        <button className="ab-back" onClick={onBack}><Icon name="arrow-left" size={20} /></button>
        <div className="search-bar" style={{ flex: 1 }}>
          <Icon name="search" size={16} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search courses, lessons, instructors…" />
          {q && <button onClick={() => setQ("")} style={{ background: "transparent", border: "none", color: "var(--color-muted)", cursor: "pointer", padding: 0 }}><Icon name="x" size={16} /></button>}
        </div>
      </div>

      <div className="scroll-pad" style={{ paddingTop: 8 }}>
        {!q && (
          <>
            <div style={{ padding: "8px 16px 4px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h4 style={{ fontSize: 13, color: "var(--color-body-green)", fontWeight: 600 }}>Recent searches</h4>
              <button style={{ background: "transparent", border: "none", color: "var(--color-muted)", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>Clear</button>
            </div>
            {recents.map((r, i) => (
              <div key={i} className="list-row" onClick={() => setQ(r)} style={{ background: "transparent" }}>
                <div className="li-ico" style={{ background: "transparent", color: "var(--color-muted)" }}>
                  <Icon name="history" size={16} />
                </div>
                <div className="li-text"><div className="li-title" style={{ fontWeight: 500 }}>{r}</div></div>
                <Icon name="arrow-up-left" size={16} style={{ color: "var(--color-muted)" }} />
              </div>
            ))}

            <div style={{ padding: "20px 16px 12px" }}>
              <h4 style={{ fontSize: 13, color: "var(--color-body-green)", fontWeight: 600 }}>Trending topics</h4>
            </div>
            <div className="chip-row">
              {trending.map(t => (
                <button key={t} className="chip" onClick={() => setQ(t)}>
                  <Icon name="trending-up" size={13} />
                  {t}
                </button>
              ))}
            </div>

            <div style={{ padding: "24px 16px 8px" }}>
              <h4 style={{ fontSize: 13, color: "var(--color-body-green)", fontWeight: 600 }}>Popular courses</h4>
            </div>
            <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 10 }}>
              {COURSES.slice(0, 3).map(c => <CourseRow key={c.id} course={c} onClick={onCourse} />)}
            </div>
          </>
        )}

        {q && results.length > 0 && (
          <div style={{ padding: "12px 16px 0" }}>
            <p style={{ fontSize: 12, marginBottom: 12, color: "var(--color-muted)" }}>{results.length} result{results.length === 1 ? "" : "s"} for "<b style={{ color: "var(--color-primary)" }}>{q}</b>"</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {results.map(c => <CourseRow key={c.id} course={c} onClick={onCourse} />)}
            </div>
          </div>
        )}

        {q && results.length === 0 && (
          <div className="empty" style={{ padding: "60px 24px" }}>
            <div className="empty-ico"><Icon name="search-x" size={28} /></div>
            <h3>No matches</h3>
            <p>Try a broader term, or browse by category.</p>
            <Button variant="secondary" size="sm" style={{ marginTop: 14 }} onClick={onBack}>Back to browse</Button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   COURSE DETAIL
   ───────────────────────────────────────────────────────────────── */
const CourseDetail = ({ course, onBack, onLesson, onEnroll }) => {
  const [tab, setTab] = useState("about");
  const enrolled = course.progress > 0 || course.id === "math-found" || course.id === "sci-ess";

  return (
    <div className="screen">
      {/* Hero cover */}
      <div style={{ position: "relative" }}>
        <div className={"cover cover--" + course.kind} style={{ height: 260, borderRadius: 0 }}>
          <Icon name={course.emblem} size={120} strokeWidth={1.1} style={{ color: "rgba(188,233,85,0.55)" }} />
        </div>

        {/* Top action bar over hero */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "8px 8px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button className="ab-back" onClick={onBack} style={{ background: "rgba(0,0,0,0.35)", color: "#fff" }}>
            <Icon name="arrow-left" size={20} />
          </button>
          <div style={{ display: "flex", gap: 4 }}>
            <button className="ab-icon" style={{ background: "rgba(0,0,0,0.35)", color: "#fff" }}><Icon name="bookmark" size={18} /></button>
            <button className="ab-icon" style={{ background: "rgba(0,0,0,0.35)", color: "#fff" }}><Icon name="share-2" size={18} /></button>
          </div>
        </div>

        {/* Floating tag */}
        <div style={{ position: "absolute", top: 22, left: "50%", transform: "translateX(-50%)" }}>
          <span className="tag tag--accent" style={{ padding: "5px 10px", fontSize: 11 }}>{course.tag}</span>
        </div>

        {/* Quick stats card */}
        <div style={{ position: "absolute", bottom: -28, left: 16, right: 16,
                      background: "var(--color-surface)", borderRadius: 16, padding: "12px 14px",
                      display: "flex", alignItems: "center", justifyContent: "space-around",
                      boxShadow: "0 8px 24px rgba(21,42,36,0.10)",
                      border: "1px solid var(--color-stroke)" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 4, justifyContent: "center" }}>
              <Icon name="star" size={14} style={{ color: "#BCE955", fill: "#BCE955" }} />
              {course.rating}
            </div>
            <div style={{ fontSize: 10, color: "var(--color-muted)", marginTop: 2 }}>Rating</div>
          </div>
          <div style={{ width: 1, height: 28, background: "var(--color-stroke)" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 16 }}>{course.lessons.split(" ")[0]}</div>
            <div style={{ fontSize: 10, color: "var(--color-muted)", marginTop: 2 }}>Lessons</div>
          </div>
          <div style={{ width: 1, height: 28, background: "var(--color-stroke)" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 16 }}>{course.time}</div>
            <div style={{ fontSize: 10, color: "var(--color-muted)", marginTop: 2 }}>Total</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "44px 16px 0" }}>
        <h1>{course.title}</h1>
        <p style={{ fontSize: 13, color: "var(--color-body-green)", marginTop: 4 }}>{course.short}</p>

        {/* Instructor */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, padding: "10px 12px", background: "var(--color-light-gray)", borderRadius: 12 }}>
          <Avatar name={course.instructor} size={36} accent="#152A24" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: "var(--color-muted)", fontWeight: 500 }}>Instructor</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-primary)" }}>{course.instructor}</div>
          </div>
          <Icon name="message-square" size={16} style={{ color: "var(--color-body-green)" }} />
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-strip" style={{ marginTop: 18 }}>
        {["about", "syllabus", "reviews"].map(t => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t === "about" ? "About" : t === "syllabus" ? "Syllabus" : "Reviews"}
          </button>
        ))}
      </div>

      <div className="scroll-pad" style={{ padding: "16px 16px 100px" }}>
        {tab === "about" && (
          <>
            <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{course.description}</p>

            <h4 style={{ marginTop: 22, marginBottom: 10 }}>What you'll learn</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                "Solve linear and quadratic equations confidently",
                "Read and interpret graphs and charts",
                "Apply formulas to real-world word problems",
                "Build vocabulary for math test directions"
              ].map((t, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <span style={{ width: 22, height: 22, borderRadius: 9999, background: "rgba(188,233,85,0.25)", display: "flex", alignItems: "center", justifyContent: "center", color: "#152A24", flexShrink: 0, marginTop: 1 }}>
                    <Icon name="check" size={12} strokeWidth={3} />
                  </span>
                  <span style={{ fontSize: 13.5, color: "var(--color-body-green)" }}>{t}</span>
                </div>
              ))}
            </div>

            <h4 style={{ marginTop: 22, marginBottom: 10 }}>Course materials</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { ico: "play-circle", label: course.lessons + " on-demand video" },
                { ico: "file-text", label: "Practice worksheets · 8 PDFs" },
                { ico: "clipboard-check", label: "End-of-section quizzes" },
                { ico: "award", label: "Certificate of completion" }
              ].map((m, i) => (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 12px", background: "var(--color-surface)", border: "1px solid var(--color-stroke)", borderRadius: 12 }}>
                  <Icon name={m.ico} size={18} style={{ color: "var(--color-body-green)" }} />
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{m.label}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "syllabus" && (
          <SyllabusList course={course} onLesson={onLesson} />
        )}

        {tab === "reviews" && (
          <ReviewList rating={course.rating} students={course.students} />
        )}
      </div>

      {/* Bottom CTA */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 16, background: "var(--color-surface)", borderTop: "1px solid var(--color-stroke)", display: "flex", gap: 10, alignItems: "center" }}>
        {enrolled ? (
          <>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: "var(--color-muted)", fontWeight: 500 }}>Enrolled · {course.progress}% complete</div>
              <div className="progress" style={{ marginTop: 4 }}><i style={{ width: course.progress + "%" }} /></div>
            </div>
            <Button variant="primary" icon="play" onClick={() => onLesson(course)}>{course.progress > 0 ? "Continue" : "Start"}</Button>
          </>
        ) : (
          <>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: "var(--color-muted)", fontWeight: 500 }}>Free with EduPath</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>Enrol · awaiting approval</div>
            </div>
            <Button variant="primary" iconAfter="arrow-right" onClick={onEnroll}>Enrol</Button>
          </>
        )}
      </div>
    </div>
  );
};

const SyllabusList = ({ course, onLesson }) => {
  const sections = course.syllabus || [
    { id: "s1", title: "Section 1 · Intro", lessons: Array.from({ length: 4 }, (_, i) => ({ id: "l" + i, title: "Lesson " + (i + 1), time: (10 + i*4) + " min", status: i < 1 ? "done" : i === 1 ? "active" : "todo" })) },
    { id: "s2", title: "Section 2 · Practice", lessons: Array.from({ length: 4 }, (_, i) => ({ id: "l2" + i, title: "Lesson " + (i + 5), time: (12 + i*3) + " min", status: "todo" })) }
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {sections.map(sec => (
        <div key={sec.id}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <h4>{sec.title}</h4>
            <span style={{ fontSize: 11, color: "var(--color-muted)", fontWeight: 500 }}>{sec.lessons.length} lessons</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            {sec.lessons.map((l, i) => (
              <div key={l.id} className="list-row"
                   onClick={() => onLesson({ ...course, currentLesson: l })}
                   style={{ borderBottom: i === sec.lessons.length - 1 ? "none" : "1px solid var(--color-stroke-2)" }}>
                <div className="li-ico" style={{
                  background: l.status === "done" ? "rgba(61,181,95,0.16)" : l.status === "active" ? "var(--color-accent)" : "var(--color-light-gray)",
                  color: l.status === "done" ? "#15803D" : l.status === "active" ? "#152A24" : "var(--color-body-green)"
                }}>
                  <Icon name={l.status === "done" ? "check" : "play"} size={14} strokeWidth={l.status === "done" ? 3 : 2} />
                </div>
                <div className="li-text">
                  <div className="li-title">{l.title}</div>
                  <div className="li-sub" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <Icon name="clock" size={11} /> {l.time}
                    {l.status === "active" && <span style={{ color: "#152A24", fontWeight: 600 }}>· In progress</span>}
                  </div>
                </div>
                <Icon name="chevron-right" size={16} style={{ color: "var(--color-muted)" }} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const ReviewList = ({ rating, students }) => {
  const reviews = [
    { name: "Mira P.", when: "2 weeks ago", stars: 5, body: "Clear explanations and the worksheets actually map to what shows up on the test. Worth it." },
    { name: "Devon W.", when: "1 month ago", stars: 5, body: "I'd been stuck on linear equations for years. The way it's broken down here finally clicked." },
    { name: "Ife L.", when: "1 month ago", stars: 4, body: "Good pace. I would have liked a few more practice problems but the lessons themselves are excellent." }
  ];
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 14px", background: "var(--color-light-gray)", borderRadius: 14, marginBottom: 16 }}>
        <div style={{ textAlign: "center", flexShrink: 0 }}>
          <div style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 32, lineHeight: 1 }}>{rating}</div>
          <div style={{ display: "flex", gap: 1, marginTop: 4, justifyContent: "center" }}>
            {[1,2,3,4,5].map(n => <Icon key={n} name="star" size={11} style={{ color: "#BCE955", fill: "#BCE955" }} />)}
          </div>
          <div style={{ fontSize: 10, color: "var(--color-muted)", marginTop: 2 }}>{students} learners</div>
        </div>
        <div style={{ flex: 1 }}>
          {[5,4,3,2,1].map(n => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, fontSize: 11, color: "var(--color-body-green)" }}>
              <span style={{ width: 8 }}>{n}</span>
              <Icon name="star" size={10} style={{ color: "#BCE955", fill: "#BCE955" }} />
              <div style={{ flex: 1, height: 4, borderRadius: 9999, background: "rgba(0,0,0,0.06)" }}>
                <div style={{ height: "100%", borderRadius: 9999, background: "#BCE955", width: (n === 5 ? 78 : n === 4 ? 18 : n === 3 ? 3 : 1) + "%" }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {reviews.map((r, i) => (
          <div key={i} className="card" style={{ padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <Avatar name={r.name} size={32} accent="#152A24" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</div>
                <div style={{ fontSize: 11, color: "var(--color-muted)" }}>{r.when}</div>
              </div>
              <div style={{ display: "flex", gap: 1 }}>
                {Array.from({length: r.stars}).map((_, n) => <Icon key={n} name="star" size={11} style={{ color: "#BCE955", fill: "#BCE955" }} />)}
              </div>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.5 }}>{r.body}</p>
          </div>
        ))}
      </div>
    </>
  );
};

Object.assign(window, { Onboarding, SignIn, Home, Catalog, Search, CourseDetail });
