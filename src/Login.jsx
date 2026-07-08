import { useState } from "react";
import supabase from "./services/supabase";
import { Mail, Lock, Eye, EyeOff, ShieldCheck, Clock, Brain, Trophy, ArrowRight, UserPlus } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const signUp = async () => {
    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      alert(error.message);
    } else {
      alert("Account created successfully! Please check your email to verify and activate your account.");
    }
  };

  const signIn = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      alert(error.message);
    } else {
      alert("Login successful");
    }
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });

    if (error) {
      alert(error.message);
    }
  };

  const forgotPassword = async () => {
    if (!email) {
      alert("Enter your email first");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });

    if (error) {
      alert(error.message);
    } else {
      alert("Password reset email sent");
    }
  };

  return (
    <div className="login-shell">
      {/* Left Column — Branding Panel */}
      <section className="login-panel">
        <div className="login-brand">
          {/* Logo container */}
          <div className="login-logo-container">
            <div className="login-mark">H</div>
            <span className="login-logo-text">Habit<span className="alive-dot">OS</span></span>
          </div>

          {/* Badge & sparkle highlights */}
          <div className="login-badge-wrapper">
            <div className="login-badge-pill">
              <span className="badge-trend-icon">📈</span>
              <span className="badge-text">Small habits, big changes.</span>
            </div>
            {/* Blue sparkles */}
            <span className="badge-sparkle sparkle-1">✦</span>
            <span className="badge-sparkle sparkle-2">✦</span>
          </div>

          {/* Heading */}
          <h1 className="login-title">
            Build habits<br />
            with a dashboard<br />
            that feels <span className="alive-text">alive.</span>
          </h1>

          {/* Paragraph */}
          <p className="login-description">
            Track routines, tasks, streaks, and AI coaching from one focused workspace.
            HabitOS keeps the daily view simple while your long-term progress stays visible.
          </p>

          {/* Highlights Grid */}
          <div className="login-metrics-grid" aria-label="HabitOS highlights">
            <div className="login-metric-card">
              <div className="metric-icon-bubble">
                <Clock className="w-5 h-5 text-[#00ff88]" />
              </div>
              <div className="metric-details">
                <strong>28d</strong>
                <span>rolling completion history</span>
              </div>
            </div>
            
            <div className="login-metric-card">
              <div className="metric-icon-bubble">
                <Brain className="w-5 h-5 text-[#00ff88]" />
              </div>
              <div className="metric-details">
                <strong>AI</strong>
                <span>pattern-based habit guidance</span>
              </div>
            </div>

            <div className="login-metric-card">
              <div className="metric-icon-bubble">
                <Trophy className="w-5 h-5 text-[#00ff88]" />
              </div>
              <div className="metric-details">
                <strong>1</strong>
                <span>place for habits and tasks</span>
              </div>
            </div>
          </div>

          {/* Footer Footnote */}
          <div className="login-footnote">
            <ShieldCheck className="w-4 h-4 text-[#00ff88]" />
            <span>Your data is private and secure.</span>
          </div>
        </div>
      </section>

      {/* Right Column — Auth Card Form View */}
      <main className="auth-card-container">
        <div className="auth-card" aria-label="Sign in">
          {/* Glowing lock top circle */}
          <div className="auth-lock-circle">
            <div className="lock-glow"></div>
            <Lock className="w-5 h-5 text-[#00ff88]" />
          </div>

          <h2>Welcome back</h2>
          <p className="auth-subtitle">Sign in to continue your habit system.</p>

          <div className="auth-form">
            {/* Email Field */}
            <div className="auth-field">
              <label htmlFor="email">Email</label>
              <div className="input-icon-wrapper">
                <Mail className="input-inline-icon" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="auth-input-element"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="input-icon-wrapper">
                <Lock className="input-inline-icon" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input-element"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button className="auth-primary-login-btn" onClick={signIn}>
              <span>Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Separator Divider */}
            <div className="auth-divider-container">
              <div className="divider-line"></div>
              <span className="divider-text">OR</span>
              <div className="divider-line"></div>
            </div>

            {/* Google Sign In */}
            <button className="auth-google-signin-btn" onClick={signInWithGoogle}>
              <svg className="google-svg-icon" viewBox="0 0 24 24" width="16" height="16">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Account Sign Up Button */}
            <button className="auth-signup-capsule-btn" onClick={signUp}>
              <UserPlus className="w-4 h-4" />
              <span>Create account</span>
            </button>

            {/* Forgot Password Link */}
            <button className="auth-forgot-link-btn" onClick={forgotPassword}>
              Forgot password?
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
