import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";

export default function ShieldHub() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const { triggerToast, safeAiFilter, inAppLockout, updateUserSettings } = useUser();

  const handleToggleSafeAi = () => {
    const nextVal = !safeAiFilter;
    updateUserSettings({ safe_ai_filter: nextVal });
    triggerToast(nextVal ? "🛡️ Safe AI filter enabled globally." : "⚠️ Safe AI filter disabled.");
  };

  const handleToggleLockout = () => {
    const nextVal = !inAppLockout;
    updateUserSettings({ in_app_lockout: nextVal });
    triggerToast(nextVal ? "🔒 Focus lockout enabled. Tabs will freeze during active Pomodoro." : "🔓 Focus lockout disabled.");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%" }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: TEXT }}>🛡️ Focus Shields & Restrictions Hub</h2>
        <p style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>
          Establish client-side restrictions and configure device-wide shields to filter adult content and silence digital distractions.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 24,
        alignItems: "start",
        width: "100%"
      }} className="shield-grid">
        <style dangerouslySetInnerHTML={{ __html: `
          @media (min-width: 850px) {
            .shield-grid {
              grid-template-columns: 1.1fr 1fr !important;
            }
          }
        `}} />

        {/* LEFT COLUMN: ACTIVE CONTROL SHIELDS */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          {/* Section 1: In-App Toggles */}
          <div style={{
            background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 24, padding: "24px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: 20
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 8 }}>
              <span>⚙️</span> In-App Restrictions
            </h3>

            {/* Toggle 1: Safe AI Filter */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              background: SURFACE2, padding: "16px", borderRadius: 16, border: `1px solid ${BORDER}88`
            }}>
              <div style={{ maxWidth: "75%" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>Strict Safe AI Filter</div>
                <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>
                  Keyword-filters queries inside AI Daily Coach, Knowledge Vault, and Chatbot to automatically restrict mature/18+ content and distraction-based logs.
                </div>
              </div>
              <button
                onClick={handleToggleSafeAi}
                style={{
                  width: "50px", height: "26px", borderRadius: "13px", border: "none",
                  background: safeAiFilter ? G : BORDER, position: "relative", cursor: "pointer",
                  transition: "background 0.2s"
                }}
              >
                <div style={{
                  width: "20px", height: "20px", borderRadius: "50%", background: "#000",
                  position: "absolute", top: "3px", left: safeAiFilter ? "27px" : "3px",
                  transition: "left 0.2s"
                }} />
              </button>
            </div>

            {/* Toggle 2: In-App Focus Lockout */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              background: SURFACE2, padding: "16px", borderRadius: 16, border: `1px solid ${BORDER}88`
            }}>
              <div style={{ maxWidth: "75%" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>In-App Focus Lockout</div>
                <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>
                  Freezes your sidebar navigation when Focus Mode is running, preventing you from clicking around the app to distract yourself.
                </div>
              </div>
              <button
                onClick={handleToggleLockout}
                style={{
                  width: "50px", height: "26px", borderRadius: "13px", border: "none",
                  background: inAppLockout ? G : BORDER, position: "relative", cursor: "pointer",
                  transition: "background 0.2s"
                }}
              >
                <div style={{
                  width: "20px", height: "20px", borderRadius: "50%", background: "#000",
                  position: "absolute", top: "3px", left: inAppLockout ? "27px" : "3px",
                  transition: "left 0.2s"
                }} />
              </button>
            </div>
          </div>

          {/* Section 2: DNS Filtering Guide */}
          <div style={{
            background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 24, padding: "24px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: 20
          }}>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 8 }}>
                <span>🔒</span> Global 18+ adult content block
              </h3>
              <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>
                Configure your OS or router to use **Cloudflare Family DNS** to block adult content, malware, and security risks device-wide.
              </p>
            </div>

            <div style={{
              background: SURFACE2, borderRadius: 16, padding: "16px", border: `1px solid ${BORDER}88`,
              fontFamily: "monospace", fontSize: 12, display: "flex", flexDirection: "column", gap: 10
            }}>
              <div>
                <strong style={{ color: G }}>IPv4 PRIMARY DNS:</strong>
                <div style={{ color: TEXT, marginTop: 2 }}>1.1.1.3</div>
              </div>
              <div style={{ borderTop: `1px dashed ${BORDER}`, paddingTop: 8 }}>
                <strong style={{ color: G }}>IPv4 SECONDARY DNS:</strong>
                <div style={{ color: TEXT, marginTop: 2 }}>1.0.0.3</div>
              </div>
              <div style={{ borderTop: `1px dashed ${BORDER}`, paddingTop: 8 }}>
                <strong style={{ color: G }}>IPv6 PRIMARY DNS:</strong>
                <div style={{ color: TEXT, marginTop: 2 }}>2606:4700:4700::1113</div>
              </div>
              <div style={{ borderTop: `1px dashed ${BORDER}`, paddingTop: 8 }}>
                <strong style={{ color: G }}>Private DNS Name (Android):</strong>
                <div style={{ color: TEXT, marginTop: 2 }}>family.cloudflare-dns.com</div>
              </div>
            </div>

            <div style={{ fontSize: 12, color: MUTED, lineHeight: "1.5em" }}>
              <strong>How to set up:</strong>
              <ul style={{ paddingLeft: 16, marginTop: 6, display: "flex", flexDirection: "column", gap: 6 }}>
                <li><strong>Windows:</strong> Settings ➔ Network & Internet ➔ Properties ➔ DNS server assignment (Edit) ➔ Set manually ➔ Enter IPs above.</li>
                <li><strong>macOS:</strong> System Settings ➔ Network ➔ Wi-Fi/Ethernet ➔ Details ➔ DNS tab ➔ Click "+" and enter IPs.</li>
                <li><strong>Android:</strong> Settings ➔ Network ➔ Private DNS ➔ Set to "Private DNS provider hostname" ➔ Enter <code>family.cloudflare-dns.com</code></li>
                <li><strong>Home Router:</strong> Log into router gateway (e.g. 192.168.1.1) ➔ Internet/WAN settings ➔ Change DNS Server 1 & 2 to <code>1.1.1.3</code> and <code>1.0.0.3</code> to block adult content on every device in your home.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: APP & BROWSER SHIELDS */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          
          {/* Section 3: Browser Extender Filters */}
          <div style={{
            background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 24, padding: "24px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: 16
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 8 }}>
              <span>🌐</span> Browser Distraction Blockers
            </h3>
            <p style={{ color: MUTED, fontSize: 12 }}>
              Since browsers sandbox web applications from directly blocking websites, we recommend coupling HabitOS with free browser extensions to enforce strict lockout:
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                {
                  title: "BlockSite (Chrome/Firefox/Edge)",
                  desc: "Block distraction domains (Youtube, Instagram, Reddit) during work. Supports scheduling syncs and custom redirect screens.",
                  badge: "Highly Popular"
                },
                {
                  title: "StayFocusd (Chrome/Firefox)",
                  desc: "Allocates a set amount of time you can waste on distraction domains. Once expired, the domains are locked out for the day.",
                  badge: "Custom Timers"
                },
                {
                  title: "Cold Turkey / SelfControl (macOS & Windows)",
                  desc: "System-level applications that block website access across all browsers and native apps. Extremely strict and cannot be bypassed once activated.",
                  badge: "Strict Lock"
                }
              ].map((x, i) => (
                <div key={i} style={{
                  background: SURFACE2, padding: "14px", borderRadius: 14, border: `1px solid ${BORDER}66`,
                  display: "flex", flexDirection: "column", gap: 6
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: 13, color: TEXT }}>{x.title}</strong>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 6,
                      background: `${G}1c`, color: G, border: `1px solid ${G}33`
                    }}>{x.badge}</span>
                  </div>
                  <div style={{ fontSize: 11, color: MUTED, lineHeight: "1.4em" }}>{x.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Device ScreenTime Setup */}
          <div style={{
            background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 24, padding: "24px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: 14
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT, display: "flex", alignItems: "center", gap: 8 }}>
              <span>📱</span> Mobile App Restrictions
            </h3>
            <p style={{ color: MUTED, fontSize: 12 }}>
              Restrict distraction apps (TikTok, Instagram, gaming applications) directly on mobile devices:
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 12, color: TEXT }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 16 }}>🍎</span>
                <div>
                  <strong>Apple iOS Screen Time:</strong>
                  <div style={{ color: MUTED, fontSize: 11, marginTop: 2 }}>
                    Go to Settings ➔ Screen Time ➔ App Limits. Add limits for "Social" and "Games". Protect with a Screen Time passcode set by a trusted friend or partner for strict enforcement.
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start", borderTop: `1px solid ${BORDER}66`, paddingTop: 10 }}>
                <span style={{ fontSize: 16 }}>🤖</span>
                <div>
                  <strong>Android Digital Wellbeing & Focus Mode:</strong>
                  <div style={{ color: MUTED, fontSize: 11, marginTop: 2 }}>
                    Go to Settings ➔ Digital Wellbeing & Parental Controls ➔ Focus Mode. Select distraction apps and pause them when focus is enabled, which hides their notifications and locks app startup.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
