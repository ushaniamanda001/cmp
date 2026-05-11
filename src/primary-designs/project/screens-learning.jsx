/* EduPath Mobile — learning & profile screens.
   Lesson Player, My Courses, Notifications, Profile, Settings, Certificates. */

/* ─────────────────────────────────────────────────────────────────
   LESSON PLAYER
   ───────────────────────────────────────────────────────────────── */
const LessonPlayer = ({ course, onBack, onComplete }) => {
  const [playing, setPlaying] = useState(true);
  const [showCaption, setShowCaption] = useState(true);
  const [tab, setTab] = useState("lessons");
  const [progress, setProgress] = useState(40);

  // Auto-scrub demo
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setProgress(p => Math.min(p + 0.5, 100)), 200);
    return () => clearInterval(id);
  }, [playing]);

  const lesson = (course && course.currentLesson) || { title: "Algebra: Linear Equations", time: "26 min", lessonNum: 8 };
  const total = "26:00";
  const elapsed = (() => {
    const sec = Math.round(progress * 0.01 * 26 * 60);
    const m = Math.floor(sec / 60); const s = sec % 60;
    return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  })();

  const lessons = [
    { n: 6, title: "Number sense & operations", time: "18 min", status: "done" },
    { n: 7, title: "Fractions, decimals, percents", time: "22 min", status: "done" },
    { n: 8, title: "Algebra: Linear Equations", time: "26 min", status: "active" },
    { n: 9, title: "Algebra: Inequalities", time: "20 min", status: "todo" },
    { n: 10, title: "Geometry foundations", time: "24 min", status: "todo" }
  ];

  return (
    <div className="player-screen">
      <div className="video">
        <div className="top-bar">
          <button className="ico-btn" onClick={onBack}><Icon name="arrow-left" size={18} /></button>
          <h4>{lesson.title}</h4>
          <button className="ico-btn"><Icon name="cast" size={16} /></button>
          <button className="ico-btn"><Icon name="more-vertical" size={16} /></button>
        </div>

        {showCaption && (
          <div className="caption">"…remember, the slope is rise over run, so for every <b style={{ color: "#BCE955" }}>one unit</b> of x…"</div>
        )}

        <div className="play-btn" onClick={() => setPlaying(p => !p)}>
          <Icon name={playing ? "pause" : "play"} size={28} style={{ marginLeft: playing ? 0 : 3 }} />
        </div>

        <div className="controls-bar">
          <div className="scrub">
            <i style={{ width: progress + "%" }} />
            <span className="knob" style={{ left: progress + "%" }} />
          </div>
          <div className="controls-row">
            <span className="time">{elapsed}</span>
            <button className="ico-btn" style={{ width: 28, height: 28, background: "transparent" }}><Icon name="skip-back" size={14} /></button>
            <button className="ico-btn" style={{ width: 28, height: 28, background: "transparent" }}><Icon name="rewind" size={14} /></button>
            <button className="ico-btn" style={{ width: 28, height: 28, background: "transparent" }} onClick={() => setPlaying(p => !p)}>
              <Icon name={playing ? "pause" : "play"} size={14} />
            </button>
            <button className="ico-btn" style={{ width: 28, height: 28, background: "transparent" }}><Icon name="fast-forward" size={14} /></button>
            <button className="ico-btn" style={{ width: 28, height: 28, background: "transparent" }}><Icon name="skip-forward" size={14} /></button>
            <span style={{ flex: 1 }} />
            <button onClick={() => setShowCaption(s => !s)} style={{ background: showCaption ? "rgba(188,233,85,0.2)" : "transparent", border: "none", padding: "3px 8px", borderRadius: 4, color: showCaption ? "#BCE955" : "#fff", fontSize: 10, fontWeight: 700, cursor: "pointer", letterSpacing: "0.05em" }}>CC</button>
            <button className="ico-btn" style={{ width: 28, height: 28, background: "transparent" }}><Icon name="settings-2" size={14} /></button>
            <span className="time" style={{ opacity: 0.7 }}>{total}</span>
          </div>
        </div>
      </div>

      <div className="body" style={{ padding: "16px 16px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <span className="tag tag--accent">Lesson {lesson.lessonNum || 8}</span>
          <span style={{ fontSize: 11, color: "var(--color-muted)" }}>Mathematics Foundations</span>
        </div>
        <h2>{lesson.title}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8, fontSize: 12, color: "var(--color-body-green)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="clock" size={12} />{lesson.time}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="user" size={12} />Dr. Priya Anand</span>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button className="btn btn--ghost btn--sm" style={{ background: "var(--color-light-gray)", flex: 1 }}>
            <Icon name="bookmark" size={14} /> Save
          </button>
          <button className="btn btn--ghost btn--sm" style={{ background: "var(--color-light-gray)", flex: 1 }}>
            <Icon name="message-square" size={14} /> Ask
          </button>
          <button className="btn btn--ghost btn--sm" style={{ background: "var(--color-light-gray)", flex: 1 }}>
            <Icon name="download" size={14} /> Notes
          </button>
        </div>

        <div className="tab-strip" style={{ marginTop: 16, paddingLeft: 0, paddingRight: 0 }}>
          {[{ id: "lessons", label: "Lessons" }, { id: "materials", label: "Materials" }, { id: "discussion", label: "Q&A" }].map(t => (
            <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>

        {tab === "lessons" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
            {lessons.map(l => (
              <div key={l.n} className={"course-row" + (l.status === "active" ? " active" : "")}
                   style={l.status === "active" ? { borderColor: "#152A24", borderWidth: 2, padding: 11 } : {}}>
                <div style={{
                  width: 42, height: 42, borderRadius: 10, flexShrink: 0,
                  background: l.status === "done" ? "rgba(61,181,95,0.16)" : l.status === "active" ? "var(--color-accent)" : "var(--color-light-gray)",
                  color: l.status === "done" ? "#15803D" : "#152A24",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: 14
                }}>
                  {l.status === "done" ? <Icon name="check" size={18} strokeWidth={3} /> : l.status === "active" ? <Icon name="play" size={16} /> : l.n}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: "var(--color-muted)", fontWeight: 500 }}>Lesson {l.n}</div>
                  <h4 style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 1, marginBottom: 1 }}>{l.title}</h4>
                  <div style={{ fontSize: 11, color: "var(--color-muted)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Icon name="clock" size={11} /> {l.time}
                  </div>
                </div>
                <Icon name={l.status === "active" ? "headphones" : "chevron-right"} size={16} style={{ color: l.status === "active" ? "#152A24" : "var(--color-muted)" }} />
              </div>
            ))}
          </div>
        )}

        {tab === "materials" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
            {[
              { ico: "file-text", name: "Linear Equations · Worksheet", size: "PDF · 312 KB" },
              { ico: "clipboard-check", name: "Lesson 8 · Practice quiz", size: "10 questions" },
              { ico: "file-spreadsheet", name: "Lesson 8 · Solution key", size: "PDF · 218 KB" }
            ].map((m, i) => (
              <div key={i} className="course-row">
                <div style={{ width: 44, height: 44, borderRadius: 10, background: "var(--color-light-gray)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-body-green)", flexShrink: 0 }}>
                  <Icon name={m.ico} size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <h4>{m.name}</h4>
                  <div style={{ fontSize: 11, color: "var(--color-muted)" }}>{m.size}</div>
                </div>
                <Icon name="download" size={16} style={{ color: "var(--color-muted)" }} />
              </div>
            ))}
          </div>
        )}

        {tab === "discussion" && (
          <div style={{ marginTop: 14 }}>
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <Avatar name="Mira P" size={32} accent="#152A24" />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Mira P.</span>
                    <span style={{ fontSize: 11, color: "var(--color-muted)" }}>· 2d ago</span>
                  </div>
                  <p style={{ fontSize: 13, marginTop: 4 }}>For practice problem 4, did anyone else get x = 7? Worked through it twice.</p>
                  <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 11, color: "var(--color-body-green)", fontWeight: 600 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="thumbs-up" size={11} /> 4</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="message-circle" size={11} /> 2 replies</span>
                  </div>
                </div>
              </div>
            </div>
            <Button variant="secondary" size="sm" block style={{ marginTop: 12 }} icon="plus">Ask a question</Button>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 22, alignItems: "center" }}>
          <Button variant="secondary" icon="arrow-left" style={{ flex: 1 }}>Previous</Button>
          <Button variant="primary" icon="check" onClick={onComplete} style={{ flex: 1.4 }}>Mark complete</Button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   MY COURSES
   ───────────────────────────────────────────────────────────────── */
const MyCourses = ({ onCourse, onNav }) => {
  const [tab, setTab] = useState("inprog");
  const inprog = COURSES.filter(c => c.progress > 0 && c.progress < 100);
  const notstarted = COURSES.filter(c => c.progress === 0).slice(0, 2);
  const completed = []; // none yet

  let list = [];
  let empty = null;
  if (tab === "inprog") { list = inprog; if (!list.length) empty = { ico: "play-circle", h: "No active courses", p: "Start a course from your library to see it here." }; }
  if (tab === "notstarted") { list = notstarted; if (!list.length) empty = { ico: "compass", h: "Nothing waiting", p: "All your enrolled courses are in progress.", cta: { label: "Browse catalog", to: "catalog" } }; }
  if (tab === "completed") { list = completed; if (!list.length) empty = { ico: "award", h: "No certificates yet", p: "Complete a course to earn your first certificate." }; }

  return (
    <div className="screen">
      <AppBar title="My Learning" right={
        <IconButton name="filter" label="Filter" />
      } />

      <div style={{ padding: "0 16px 14px" }}>
        <div className="hero-dark" style={{ padding: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <StreakRing value={5} max={7} dark size={50} strokeW={5} />
            <div style={{ flex: 1, minWidth: 0, position: "relative", zIndex: 1 }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", fontWeight: 500 }}>This week</div>
              <h3 style={{ color: "#fff", fontSize: 16, marginTop: 2 }}><span className="accent-word">3 lessons</span> finished · 5h watched</h3>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>2 more to keep a 7-day streak.</div>
            </div>
          </div>
        </div>
      </div>

      <div className="tab-strip">
        <button className={tab === "inprog" ? "active" : ""} onClick={() => setTab("inprog")}>In progress · {inprog.length}</button>
        <button className={tab === "notstarted" ? "active" : ""} onClick={() => setTab("notstarted")}>Not started · {notstarted.length}</button>
        <button className={tab === "completed" ? "active" : ""} onClick={() => setTab("completed")}>Completed · {completed.length}</button>
      </div>

      <div className="scroll-pad-mini" style={{ padding: "16px 16px 0" }}>
        {empty ? (
          <div className="empty">
            <div className="empty-ico"><Icon name={empty.ico} size={28} /></div>
            <h3>{empty.h}</h3>
            <p>{empty.p}</p>
            {empty.cta && <Button variant="primary" size="sm" style={{ marginTop: 14 }} onClick={() => onNav(empty.cta.to)}>{empty.cta.label}</Button>}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {list.map(c => (
              <div key={c.id} className="card" style={{ padding: 0, overflow: "hidden", cursor: "pointer" }} onClick={() => onCourse(c)}>
                <div style={{ display: "flex", gap: 12, padding: 12 }}>
                  <CourseCover kind={c.kind} size={72} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10.5, color: "var(--color-muted)", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" }}>{c.tag}</div>
                    <h4 style={{ marginTop: 2, marginBottom: 6 }}>{c.title}</h4>
                    {c.progress > 0 ? (
                      <>
                        <div style={{ fontSize: 11, color: "var(--color-muted)" }}>Lesson {Math.round(c.progress / 100 * 12)} of 12 · {c.time} left</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                          <div className="progress" style={{ flex: 1 }}><i style={{ width: c.progress + "%" }} /></div>
                          <span style={{ fontSize: 11, fontWeight: 600, color: "#152A24", fontFamily: "var(--font-mono)" }}>{c.progress}%</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: 11, color: "var(--color-muted)" }}>{c.lessons} · {c.time}</div>
                        <Button size="sm" variant="primary" iconAfter="arrow-right" style={{ marginTop: 8 }} onClick={(e) => { e.stopPropagation(); onCourse(c); }}>Start</Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   NOTIFICATIONS
   ───────────────────────────────────────────────────────────────── */
const Notifications = ({ onBack }) => {
  const [items, setItems] = useState(NOTIFS);
  const today = items.filter(i => i.when.includes("min") || i.when.includes("h ago"));
  const earlier = items.filter(i => !i.when.includes("min") && !i.when.includes("h ago"));
  const markAll = () => setItems(items.map(i => ({ ...i, read: true })));

  return (
    <div className="screen">
      <AppBar title="Inbox" right={
        <Button variant="ghost" size="sm" onClick={markAll}>Mark all read</Button>
      } />

      {items.length === 0 ? (
        <div className="empty" style={{ padding: 60 }}>
          <div className="empty-ico"><Icon name="inbox" size={28} /></div>
          <h3>All caught up</h3>
          <p>You'll see updates here when there's something new.</p>
        </div>
      ) : (
        <div className="scroll-pad-mini">
          {today.length > 0 && (
            <>
              <div style={{ padding: "8px 16px 6px", fontSize: 12, fontWeight: 600, color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Today</div>
              {today.map(n => <NotificationRow key={n.id} n={n} />)}
            </>
          )}
          {earlier.length > 0 && (
            <>
              <div style={{ padding: "16px 16px 6px", fontSize: 12, fontWeight: 600, color: "var(--color-muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>Earlier</div>
              {earlier.map(n => <NotificationRow key={n.id} n={n} />)}
            </>
          )}
        </div>
      )}
    </div>
  );
};

const NotificationRow = ({ n }) => (
  <div className={"notif-row" + (!n.read ? " unread" : "")}>
    <div className={"ni-ico ni-ico--" + n.tone}>
      <Icon name={n.ico} size={16} />
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.35 }}>{n.title}</div>
      <p style={{ fontSize: 12, marginTop: 3 }}>{n.body}</p>
      <div style={{ fontSize: 11, color: "var(--color-muted)", marginTop: 6, fontWeight: 500 }}>{n.when}</div>
    </div>
    {!n.read && <span style={{ width: 8, height: 8, borderRadius: 9999, background: "var(--color-accent)", marginTop: 6, flexShrink: 0 }} />}
  </div>
);

/* ─────────────────────────────────────────────────────────────────
   PROFILE
   ───────────────────────────────────────────────────────────────── */
const Profile = ({ user, onNav, onLogout }) => (
  <div className="screen">
    <AppBar title="Profile" right={
      <IconButton name="settings" onClick={() => onNav("settings")} label="Settings" />
    } />

    <div style={{ padding: "0 16px 16px" }}>
      <div className="hero-dark" style={{ padding: 18, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Avatar name={user.name} size={68} />
        <h2 style={{ color: "#fff", marginTop: 12 }}>{user.name}</h2>
        <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 12, marginTop: 4, position: "relative", zIndex: 1 }}>{user.email}</div>
        <div style={{ display: "flex", gap: 14, marginTop: 6, color: "rgba(255,255,255,0.65)", fontSize: 11, fontWeight: 500, position: "relative", zIndex: 1 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="map-pin" size={11} />{user.city}</span>
          <span>·</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="calendar" size={11} />{user.joined}</span>
        </div>
        <Button variant="primary" size="sm" iconAfter="edit-2" style={{ marginTop: 14 }}>Edit profile</Button>
      </div>
    </div>

    <div style={{ padding: "0 16px 14px" }}>
      <div className="stat-row">
        <div className="stat-card"><div className="num">{user.stats.enrolled}</div><div className="lbl">Enrolled</div></div>
        <div className="stat-card"><div className="num">{user.stats.completed}</div><div className="lbl">Completed</div></div>
        <div className="stat-card"><div className="num">{user.stats.hours}<span style={{ fontSize: 13, color: "var(--color-muted)" }}>h</span></div><div className="lbl">Watched</div></div>
      </div>
    </div>

    <SectionHeader title="Activity" />
    <div className="list-group">
      <ListRow icon="award" title="Certificates" sub={CERTIFICATES.length + " earned"} onClick={() => onNav("certificates")} />
      <ListRow icon="bookmark" title="Saved lessons" sub="14 saved" />
      <ListRow icon="history" title="Watch history" sub="Past 30 days" />
      <ListRow icon="message-square" title="Discussions" sub="3 active threads" />
    </div>

    <SectionHeader title="Account" />
    <div className="list-group">
      <ListRow icon="settings" title="Settings" onClick={() => onNav("settings")} />
      <ListRow icon="life-buoy" title="Help & support" />
      <ListRow icon="file-text" title="Terms & privacy" />
      <ListRow icon="log-out" title="Sign out" onClick={onLogout} danger />
    </div>

    <div className="scroll-pad-mini" style={{ textAlign: "center", padding: "24px 16px 0", fontSize: 11, color: "var(--color-muted)" }}>
      <LogoMark size={24} />
      <div style={{ marginTop: 8 }}>EduPath · Course Management Portal</div>
      <div>Version 1.0.0 · © Future CX Lanka</div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────────────
   SETTINGS
   ───────────────────────────────────────────────────────────────── */
const Settings = ({ onBack, theme, onTheme }) => {
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [autoplay, setAutoplay] = useState(true);
  const [downloads, setDownloads] = useState(false);
  const [captions, setCaptions] = useState(true);

  return (
    <div className="screen">
      <AppBar title="Settings" back onBack={onBack} />

      <div className="scroll-pad-mini" style={{ paddingTop: 8 }}>
        <SectionHeader title="Account" />
        <div className="list-group">
          <ListRow icon="user" title="Personal information" sub="Name, email, address" />
          <ListRow icon="lock" title="Password & security" sub="Change password, 2-factor" />
          <ListRow icon="credit-card" title="Subscription" sub="Free tier · institutional" />
        </div>

        <SectionHeader title="Notifications" />
        <div className="list-group">
          <ListRow icon="bell" title="Push notifications" sub="Approvals, new lessons, streaks" right={<Switch on={push} onChange={setPush} />} />
          <ListRow icon="mail" title="Email digest" sub="Weekly summary, every Monday" right={<Switch on={email} onChange={setEmail} />} />
          <ListRow icon="moon" title="Quiet hours" sub="10:00 PM – 7:00 AM" />
        </div>

        <SectionHeader title="Playback" />
        <div className="list-group">
          <ListRow icon="play" title="Autoplay next lesson" right={<Switch on={autoplay} onChange={setAutoplay} />} />
          <ListRow icon="captions" title="Captions on by default" right={<Switch on={captions} onChange={setCaptions} />} />
          <ListRow icon="gauge" title="Default playback speed" sub="1.0×" />
          <ListRow icon="download" title="Download over Wi-Fi only" right={<Switch on={!downloads} onChange={(v) => setDownloads(!v)} />} />
        </div>

        <SectionHeader title="Appearance" />
        <div className="list-group">
          <div className="list-row" onClick={() => onTheme(theme === "dark" ? "light" : "dark")}>
            <div className="li-ico"><Icon name={theme === "dark" ? "moon" : "sun"} size={16} /></div>
            <div className="li-text">
              <div className="li-title">Dark mode</div>
              <div className="li-sub">Easier on the eyes after sunset</div>
            </div>
            <Switch on={theme === "dark"} onChange={(v) => onTheme(v ? "dark" : "light")} />
          </div>
          <ListRow icon="languages" title="Language" sub="English (UK)" />
        </div>

        <SectionHeader title="Data" />
        <div className="list-group">
          <ListRow icon="hard-drive" title="Storage" sub="218 MB used · 4 lessons offline" />
          <ListRow icon="trash-2" title="Clear cache" sub="40 MB" />
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   CERTIFICATES
   ───────────────────────────────────────────────────────────────── */
const Certificates = ({ onBack }) => (
  <div className="screen">
    <AppBar title="Certificates" back onBack={onBack} />

    <div className="scroll-pad-mini" style={{ padding: "0 16px" }}>
      <div className="hero-dark" style={{ padding: 16, marginBottom: 16, display: "flex", gap: 14, alignItems: "center" }}>
        <div style={{ width: 60, height: 60, borderRadius: 16, background: "var(--color-accent)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative", zIndex: 1 }}>
          <Icon name="award" size={30} strokeWidth={1.6} />
        </div>
        <div style={{ flex: 1, position: "relative", zIndex: 1 }}>
          <Eyebrow dark>Your achievements</Eyebrow>
          <h3 style={{ color: "#fff", marginTop: 8 }}>{CERTIFICATES.length} certificates <span className="accent-word">earned</span></h3>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 4 }}>30 hours of verified learning.</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {CERTIFICATES.map(c => (
          <div key={c.id} className="cert-card">
            <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative", zIndex: 1 }}>
              <div className="cert-seal"><Icon name="award" size={18} strokeWidth={1.6} /></div>
              <div className="cert-meta" style={{ flex: 1 }}>Issued {c.issued} · {c.hours}</div>
            </div>
            <h4>{c.title}</h4>
            <div style={{ display: "flex", gap: 6, position: "relative", zIndex: 1 }}>
              <Button variant="secondary" size="sm" icon="external-link">View</Button>
              <Button variant="ghost" size="sm" icon="share-2">Share</Button>
              <Button variant="ghost" size="sm" icon="download">PDF</Button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 24, padding: 16, background: "var(--color-light-gray)", borderRadius: 14, textAlign: "center" }}>
        <Icon name="trophy" size={28} style={{ color: "var(--color-body-green)" }} />
        <h4 style={{ marginTop: 8 }}>2 courses away from your next certificate</h4>
        <p style={{ fontSize: 12, marginTop: 4 }}>Complete <b style={{ color: "var(--color-primary)" }}>Mathematics Foundations</b> to add it to your collection.</p>
      </div>
    </div>
  </div>
);

Object.assign(window, { LessonPlayer, MyCourses, Notifications, Profile, Settings, Certificates });
