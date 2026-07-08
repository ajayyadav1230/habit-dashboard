
export default function LandingPage({ onGetStarted }) {
  return (
    <div style={{
      background: "#030008",
      color: "#e8e8f0",
      fontFamily: "Inter, 'DM Sans', system-ui, sans-serif",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Decorative ambient background glows */}
      <div style={{
        position: "absolute", top: "-10%", left: "20%", width: "600px", height: "600px",
        background: "radial-gradient(circle, rgba(0, 255, 136, 0.08) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 1
      }} />
      <div style={{
        position: "absolute", bottom: "10%", right: "10%", width: "500px", height: "500px",
        background: "radial-gradient(circle, rgba(167, 139, 250, 0.08) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 1
      }} />

      {/* HEADER */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(3, 0, 8, 0.8)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        height: "70px", display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 40px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: "linear-gradient(135deg, #00ff88, #00cc6a)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
          }}>⬡</div>
          <span style={{ fontSize: 18, fontWeight: 900, letterSpacing: "-0.02em" }}>HabitOS</span>
        </div>

        <nav style={{ display: "flex", gap: 24, fontSize: 14, fontWeight: 500 }} className="desktop-only">
          <a href="#features" style={{ color: "#5a5a7a", textDecoration: "none", transition: "color 0.2s" }} onMouseOver={e=>e.target.style.color="#e8e8f0"} onMouseOut={e=>e.target.style.color="#5a5a7a"}>Features</a>
          <a href="#pricing" style={{ color: "#5a5a7a", textDecoration: "none", transition: "color 0.2s" }} onMouseOver={e=>e.target.style.color="#e8e8f0"} onMouseOut={e=>e.target.style.color="#5a5a7a"}>Pricing</a>
        </nav>

        <button
          onClick={onGetStarted}
          style={{
            padding: "10px 20px", borderRadius: 10, border: "none",
            background: "linear-gradient(135deg, #00ff88, #00cc6a)",
            color: "#000", fontWeight: 800, cursor: "pointer", fontSize: 13,
            boxShadow: "0 4px 15px rgba(0, 255, 136, 0.2)"
          }}
        >
          Sign In
        </button>
      </header>

      {/* HERO SECTION */}
      <section style={{
        position: "relative", zIndex: 10,
        padding: "100px 20px 80px", textAlign: "center",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 24,
        maxWidth: "800px", margin: "0 auto"
      }}>
        <div style={{
          background: "rgba(0, 255, 136, 0.1)", border: "1px solid rgba(0, 255, 136, 0.3)",
          color: "#00ff88", padding: "6px 14px", borderRadius: 20, fontSize: 11, fontWeight: 700,
          letterSpacing: "0.1em", textTransform: "uppercase"
        }}>
          ✨ Production-Ready SaaS system
        </div>
        
        <h1 style={{
          fontSize: "56px", fontWeight: 900, letterSpacing: "-0.03em", lineHeight: 1.1,
          background: "linear-gradient(180deg, #ffffff 0%, #a7a7af 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
        }}>
          Your Personal Life Operating System
        </h1>

        <p style={{ color: "#8b8b9a", fontSize: "18px", lineHeight: 1.5, maxWidth: "600px" }}>
          Track habits, organize daily tasks, write reflections, run deep focus Pomodoro timers, and sync real GPS jogs — all inside one unified SaaS command center.
        </p>

        <div className="landing-hero-actions" style={{ gap: 14, marginTop: 12 }}>
          <button
            onClick={onGetStarted}
            className="landing-btn"
            style={{
              padding: "16px 36px", borderRadius: 12, border: "none",
              background: "#00ff88", color: "#000", fontWeight: 900, cursor: "pointer", fontSize: 15,
              boxShadow: "0 8px 24px rgba(0, 255, 136, 0.3)"
            }}
          >
            Get Started For Free
          </button>
          <a
            href="#features"
            className="landing-btn outline"
            style={{
              padding: "16px 36px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.03)", color: "#e8e8f0", fontWeight: 700, cursor: "pointer",
              fontSize: 15, textDecoration: "none", display: "inline-block", textAlign: "center"
            }}
          >
            Learn More
          </a>
        </div>

        {/* Visual Mockup Container */}
        <div style={{
          marginTop: "60px", width: "100%", maxWidth: "760px",
          background: "rgba(15, 5, 28, 0.6)", border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: 20, padding: "12px", boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
          position: "relative"
        }}>
          <div style={{
            display: "flex", gap: 6, marginBottom: 12, paddingLeft: 8
          }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffd166" }} />
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#00ff88" }} />
          </div>
          <div style={{
            background: "#0f0b18", height: "360px", borderRadius: 12, overflow: "hidden",
            display: "flex", alignItems: "center", justifyContent: "center", position: "relative"
          }}>
            {/* Mock Dashboard Screenshot View */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "85%" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>🏠 Performance Command Center</div>
                  <div style={{ fontSize: 11, color: "#8236d8" }}>Welcome back Ajay · Level 4 Consistency Builder</div>
                </div>
                <div style={{ background: "rgba(0, 255, 136, 0.15)", color: "#00ff88", padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 700 }}>
                  ★ 17 Day Streak
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
                <div style={{ background: "#170a2b", border: "1px solid #301354", padding: 16, borderRadius: 12, textAlign: "left" }}>
                  <span style={{ fontSize: 10, color: "#8236d8" }}>DAILY XP</span>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#00ff88", marginTop: 4 }}>3,420</div>
                </div>
                <div style={{ background: "#170a2b", border: "1px solid #301354", padding: 16, borderRadius: 12, textAlign: "left" }}>
                  <span style={{ fontSize: 10, color: "#8236d8" }}>COMPLETION RATE</span>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#00ff88", marginTop: 4 }}>84%</div>
                </div>
                <div style={{ background: "#170a2b", border: "1px solid #301354", padding: 16, borderRadius: 12, textAlign: "left" }}>
                  <span style={{ fontSize: 10, color: "#8236d8" }}>ACTIVE CHALLENGES</span>
                  <div style={{ fontSize: 24, fontWeight: 900, color: "#00ff88", marginTop: 4 }}>Workout 30d</div>
                </div>
              </div>
              <div style={{ background: "#170a2b", border: "1px solid #301354", height: 100, borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#fff", fontWeight: 700 }}>🏃‍♂️ Cardio Run Tracking</span>
                  <span style={{ color: "#00ff88", fontWeight: 800 }}>4.8 km · 25:30</span>
                </div>
                <div style={{ height: 6, background: "rgba(255,255,255,0.05)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: "80%", height: "100%", background: "#00ff88", borderRadius: 3 }} />
                </div>
              </div>
            </div>
            {/* Ambient blur overlay */}
            <div style={{
              position: "absolute", bottom: 0, left: 0, right: 0, height: "100px",
              background: "linear-gradient(to top, #0f0b18, transparent)", pointerEvents: "none"
            }} />
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="features" style={{
        padding: "80px 20px", maxWidth: "1000px", margin: "0 auto",
        borderTop: "1px solid rgba(255,255,255,0.05)", zIndex: 10, position: "relative"
      }}>
        <h2 style={{ fontSize: "28px", fontWeight: 800, textAlign: "center", marginBottom: 40 }}>
          Everything you need to streamline focus.
        </h2>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24
        }}>
          {[
            { icon: "🔥", title: "Habit Tracking", desc: "Build streaks using interactive heatmaps, categorization metrics, and consistent routines mapping." },
            { icon: "📅", title: "Daily Planner", desc: "Integrate tasks with habits, reschedule items in a timeline, and organize your schedules." },
            { icon: "⏳", title: "Focus Mode", desc: "Lock out distractions with countdown Pomodoro workstation counters and deep custom shield blocks." },
            { icon: "🧠", title: "Knowledge Vault", desc: "Your second brain. Record logs, write notes, compile markdown files, and format vault journals." },
            { icon: "🛰️", title: "GPS Run Syncing", desc: "Track outdoor walks, jogs, and cycles live. Map routes to coordinates and sync stats automatically." },
            { icon: "✦", title: "AI Coach Insights", desc: "Blunt, encouraging reports powered by Claude. Analyzes weekly data loops to suggest custom recommendations." }
          ].map((f, i) => (
            <div
              key={i}
              style={{
                background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255,255,255,0.05)",
                padding: "24px", borderRadius: 16, transition: "transform 0.2s, border-color 0.2s",
                textAlign: "left"
              }}
              onMouseOver={e=>{e.currentTarget.style.borderColor="rgba(0,255,136,0.3)";e.currentTarget.style.transform="translateY(-4px)"}}
              onMouseOut={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.05)";e.currentTarget.style.transform="translateY(0)"}}
            >
              <div style={{ fontSize: "32px", marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: 8, color: "#fff" }}>{f.title}</h3>
              <p style={{ color: "#8b8b9a", fontSize: "13px", lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING PLANS */}
      <section id="pricing" style={{
        padding: "80px 20px 100px", maxWidth: "800px", margin: "0 auto",
        borderTop: "1px solid rgba(255,255,255,0.05)", zIndex: 10, position: "relative"
      }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h2 style={{ fontSize: "32px", fontWeight: 800, marginBottom: 12 }}>Simple, transparent pricing</h2>
          <p style={{ color: "#8b8b9a", fontSize: "15px" }}>Unlock full consistency metrics today.</p>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 28,
          alignItems: "start"
        }}>
          {/* FREE PLAN */}
          <div style={{
            background: "rgba(255, 255, 255, 0.01)", border: "1px solid rgba(255, 255, 255, 0.05)",
            padding: "32px", borderRadius: 20, textAlign: "left"
          }}>
            <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#fff" }}>Free Tier</h3>
            <p style={{ color: "#8b8b9a", fontSize: "13px", marginTop: 4 }}>Basic habit building system.</p>
            
            <div style={{ margin: "24px 0" }}>
              <span style={{ fontSize: "36px", fontWeight: 900, color: "#fff" }}>$0</span>
              <span style={{ color: "#5a5a7a", fontSize: "14px" }}> / forever</span>
            </div>

            <ul style={{ listStyle: "none", padding: 0, margin: "24px 0", display: "flex", flexDirection: "column", gap: 10, fontSize: "13px", color: "#a7a7af" }}>
              <li>✓ Basic habit log metrics</li>
              <li>✓ Tasks & Daily Planner logs</li>
              <li>✓ Gamification achievements (XP)</li>
              <li>✗ Focus Mode pomodoro workstation</li>
              <li>✗ Second brain Knowledge Vault</li>
              <li>✗ Live GPS tracking run syncs</li>
            </ul>

            <button
              onClick={onGetStarted}
              style={{
                width: "100%", padding: "12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)",
                background: "transparent", color: "#fff", fontWeight: 700, cursor: "pointer", fontSize: "13px"
              }}
            >
              Get Started Free
            </button>
          </div>

          {/* PRO PLAN */}
          <div style={{
            background: "rgba(0, 255, 136, 0.02)", border: "2px solid #00ff88",
            padding: "32px", borderRadius: 20, textAlign: "left", position: "relative",
            boxShadow: "0 10px 30px rgba(0, 255, 136, 0.05)"
          }}>
            <div style={{
              position: "absolute", top: -12, right: 20, background: "#00ff88", color: "#000",
              fontSize: 10, fontWeight: 900, padding: "4px 10px", borderRadius: 20, textTransform: "uppercase"
            }}>
              Most Popular
            </div>

            <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#fff" }}>Pro Performance</h3>
            <p style={{ color: "#00ff88", fontSize: "13px", marginTop: 4 }}>Unlock unlimited consistency suite.</p>
            
            <div style={{ margin: "24px 0" }}>
              <span style={{ fontSize: "36px", fontWeight: 900, color: "#fff" }}>$7</span>
              <span style={{ color: "#a7a7af", fontSize: "14px" }}> / month</span>
            </div>

            <ul style={{ listStyle: "none", padding: 0, margin: "24px 0", display: "flex", flexDirection: "column", gap: 10, fontSize: "13px", color: "#e8e8f0" }}>
              <li>✓ <strong>All Free Tier</strong> features</li>
              <li>✓ Unlock <strong>Focus Mode Workstation</strong></li>
              <li>✓ Unlock <strong>Knowledge Vault (Second Brain)</strong></li>
              <li>✓ <strong>Live GPS activities sync</strong> logs</li>
              <li>✓ Claude-powered <strong>AI coach reports</strong></li>
              <li>✓ Custom gamification theme skin shop</li>
            </ul>

            <button
              onClick={onGetStarted}
              style={{
                width: "100%", padding: "12px", borderRadius: 10, border: "none",
                background: "#00ff88", color: "#000", fontWeight: 800, cursor: "pointer", fontSize: "13px",
                boxShadow: "0 4px 15px rgba(0, 255, 136, 0.3)"
              }}
            >
              Upgrade to Pro
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{
        marginTop: "auto", borderTop: "1px solid rgba(255,255,255,0.05)",
        padding: "30px 40px", display: "flex", justifyContent: "space-between", alignItems: "center",
        fontSize: "12px", color: "#5a5a7a"
      }}>
        <span>© 2026 HabitOS Performance Inc.</span>
        <span>Secure Stripe Payments · Cloud Database Sync</span>
      </footer>
    </div>
  );
}
