/* EduPath Mobile — App shell, routing, tweaks. */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "cardStyle": "cover",
  "showMiniPlayer": true,
  "accentIntensity": "normal"
}/*EDITMODE-END*/;

const App = () => {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const theme = tweaks.theme;
  const setTheme = (v) => setTweak("theme", v);

  // Routing — stack-based so the back button is meaningful
  const [stack, setStack] = useState(["onboarding"]);
  const screen = stack[stack.length - 1];
  const push = (s) => setStack(prev => [...prev, s]);
  const replace = (s) => setStack([s]);
  const pop = () => setStack(prev => prev.length > 1 ? prev.slice(0, -1) : prev);
  const goTab = (s) => setStack(["home"].includes(s) ? [s] : [s]);

  // Per-screen state
  const [course, setCourse] = useState(COURSES[0]);
  const [showCelebrate, setShowCelebrate] = useState(false);

  // Tab-bar visible on these top-level screens
  const TAB_SCREENS = ["home", "catalog", "mycourses", "notifs", "profile"];
  const showTabbar = TAB_SCREENS.includes(screen);
  const showMini = tweaks.showMiniPlayer && ["home", "catalog", "mycourses", "profile"].includes(screen);

  // Map tabbar selection
  const onTab = (id) => {
    if (id === "notifs") setStack(["notifs"]);
    else setStack([id]);
  };

  const onContinue = () => { setCourse(COURSES[0]); push("lesson"); };
  const onCourse = (c) => { setCourse(c); push("course"); };
  const onLesson = (c) => { setCourse(c); push("lesson"); };
  const onComplete = () => {
    setShowCelebrate(true);
  };
  const onSearch = () => push("search");
  const onLogout = () => replace("signin");

  // Apply theme as class on root
  useEffect(() => {
    document.body.style.background = theme === "dark" ? "#0F1F1A" : "#FAFAFA";
  }, [theme]);

  return (
    <div className={"app-root" + (theme === "dark" ? " dark" : "")}>
      {screen === "onboarding" && <Onboarding onFinish={() => replace("signin")} />}
      {screen === "signin" && <SignIn onSignIn={() => replace("home")} onBack={() => replace("onboarding")} />}

      {screen === "home" && (
        <Home user={USER} onContinue={onContinue} onCourse={onCourse} onNav={(s) => onTab(s)} onSearch={onSearch} />
      )}

      {screen === "catalog" && (
        <Catalog onCourse={onCourse} onSearch={onSearch} />
      )}

      {screen === "search" && (
        <Search onBack={pop} onCourse={onCourse} />
      )}

      {screen === "course" && (
        <CourseDetail course={course} onBack={pop} onLesson={onLesson} onEnroll={() => alert("Enrolment requested")} />
      )}

      {screen === "lesson" && (
        <LessonPlayer course={course} onBack={pop} onComplete={onComplete} />
      )}

      {screen === "mycourses" && (
        <MyCourses onCourse={onCourse} onNav={(s) => onTab(s)} />
      )}

      {screen === "notifs" && (
        <Notifications onBack={pop} />
      )}

      {screen === "profile" && (
        <Profile user={USER} onNav={(s) => { if (TAB_SCREENS.includes(s)) onTab(s); else push(s); }} onLogout={onLogout} />
      )}

      {screen === "settings" && (
        <Settings onBack={pop} theme={theme} onTheme={setTheme} />
      )}

      {screen === "certificates" && (
        <Certificates onBack={pop} />
      )}

      {/* Persistent overlays */}
      {showMini && screen !== "lesson" && (
        <MiniPlayer
          active
          onPlay={onContinue}
          onOpen={() => onCourse(COURSES[0])}
        />
      )}
      {showTabbar && (
        <Tabbar
          active={screen}
          onChange={onTab}
          badges={{ notifs: 3 }}
        />
      )}

      <Celebration open={showCelebrate} onClose={() => { setShowCelebrate(false); pop(); }} lessonTitle="Algebra: Linear Equations" />
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   Tweaks panel
   ───────────────────────────────────────────────────────────────── */
const Tweaks = () => {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Theme">
        <TweakRadio
          label="Mode"
          value={tweaks.theme}
          onChange={(v) => setTweak("theme", v)}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" }
          ]}
        />
      </TweakSection>
      <TweakSection label="Surfaces">
        <TweakToggle
          label="Continue-learning mini player"
          value={tweaks.showMiniPlayer}
          onChange={(v) => setTweak("showMiniPlayer", v)}
        />
      </TweakSection>
    </TweaksPanel>
  );
};

/* Mount: AndroidDevice frame wrapping the App */
const Mount = () => (
  <AndroidDevice width={412} height={892}>
    <App />
  </AndroidDevice>
);

const root = ReactDOM.createRoot(document.getElementById("device-mount"));
root.render(<Mount />);

const tweaksRoot = ReactDOM.createRoot(document.getElementById("tweaks-panel"));
tweaksRoot.render(<Tweaks />);
