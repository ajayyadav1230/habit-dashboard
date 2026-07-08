/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import { taskService } from "../../services/taskService";
import { userService } from "../../services/userService";
import ShieldHub from "./ShieldHub";

export default function FocusMode() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const { awardXp, triggerToast, inAppLockout, updateUserSettings } = useUser();

  const [tasks, setTasks] = useState([]);
  const [focusSubTab, setFocusSubTab] = useState("timer"); // "timer" | "shields"

  const userId = user?.id || "guest";

  useEffect(() => {
    if (user) {
      taskService.getTasks(user.id).then(setTasks).catch(console.error);
    } else {
      const saved = localStorage.getItem("tasks_guest");
      if (saved) setTasks(JSON.parse(saved));
    }
  }, [user]);

  const onFocusStateChange = (running) => {
    updateUserSettings({ in_app_lockout: running });
  };

  const completeTask = async (taskId) => {
    const updated = tasks.map(t => t.id === taskId ? { ...t, completed: true } : t);
    setTasks(updated);
    if (!user) localStorage.setItem("tasks_guest", JSON.stringify(updated));
    awardXp(15, "Task Completed");
    triggerToast("🎯 Task Completed! +15 XP");

    if (user) {
      try {
        await taskService.updateTask(user.id, taskId, { completed: true });
      } catch (err) {
        console.error("Error updating task completion:", err);
      }
    }
  };
  const [selectedTask, setSelectedTask] = useState(null);
  const [customTaskTitle, setCustomTaskTitle] = useState("");
  const [isFocusing, setIsFocusing] = useState(false);
  const [timerDuration, setTimerDuration] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerState, setTimerState] = useState("idle"); // 'idle' | 'running' | 'paused' | 'completed'
  const [showTaskDropdown, setShowTaskDropdown] = useState(false);
  const [hardLockout, setHardLockout] = useState(false);

  // --- Audio States ---
  const [selectedSound, setSelectedSound] = useState("off");
  const [soundVolume, setSoundVolume] = useState(0.5);

  const [focusHistory, setFocusHistory] = useState([]);

  const timerRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioNodesRef = useRef({});
  const gainNodeRef = useRef(null);

  // Web Audio Synth Functions
  function stopSound() {
    try {
      const nodes = audioNodesRef.current;
      if (nodes) {
        if (nodes.source) { try { nodes.source.stop(); } catch { /* ignore */ } }
        if (nodes.oscL) { try { nodes.oscL.stop(); } catch { /* ignore */ } }
        if (nodes.oscR) { try { nodes.oscR.stop(); } catch { /* ignore */ } }
        if (nodes.osc1) { try { nodes.osc1.stop(); } catch { /* ignore */ } }
        if (nodes.osc2) { try { nodes.osc2.stop(); } catch { /* ignore */ } }
        if (nodes.osc3) { try { nodes.osc3.stop(); } catch { /* ignore */ } }
        if (nodes.lfo) { try { nodes.lfo.stop(); } catch { /* ignore */ } }
      }
      audioNodesRef.current = {};
      if (gainNodeRef.current) {
        gainNodeRef.current.disconnect();
        gainNodeRef.current = null;
      }
    } catch (err) {
      console.error("Error stopping sound:", err);
    }
  }

  function startSound(soundType, volume) {
    stopSound();
    if (soundType === "off") return;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(volume, ctx.currentTime);
      mainGain.connect(ctx.destination);
      gainNodeRef.current = mainGain;

      if (soundType === "brown") {
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= 3.5;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        const lpFilter = ctx.createBiquadFilter();
        lpFilter.type = "lowpass";
        lpFilter.frequency.setValueAtTime(350, ctx.currentTime);

        noiseSource.connect(lpFilter);
        lpFilter.connect(mainGain);
        noiseSource.start();

        audioNodesRef.current = { source: noiseSource, filter: lpFilter };
      } 
      else if (soundType === "binaural") {
        const oscL = ctx.createOscillator();
        oscL.type = "sine";
        oscL.frequency.setValueAtTime(200, ctx.currentTime);

        const oscR = ctx.createOscillator();
        oscR.type = "sine";
        oscR.frequency.setValueAtTime(240, ctx.currentTime);

        const panL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        const panR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

        if (panL && panR) {
          panL.pan.setValueAtTime(-1, ctx.currentTime);
          panR.pan.setValueAtTime(1, ctx.currentTime);

          oscL.connect(panL).connect(mainGain);
          oscR.connect(panR).connect(mainGain);
          audioNodesRef.current = { oscL, oscR, panL, panR };
        } else {
          oscL.connect(mainGain);
          oscR.connect(mainGain);
          audioNodesRef.current = { oscL, oscR };
        }

        oscL.start();
        oscR.start();
      } 
      else if (soundType === "zen") {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const osc3 = ctx.createOscillator();

        osc1.type = "triangle";
        osc1.frequency.setValueAtTime(65.41, ctx.currentTime); // C2

        osc2.type = "sine";
        osc2.frequency.setValueAtTime(97.99, ctx.currentTime); // G2

        osc3.type = "triangle";
        osc3.frequency.setValueAtTime(130.81, ctx.currentTime); // C3

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(220, ctx.currentTime);

        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(0.08, ctx.currentTime); // very slow cycle
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(80, ctx.currentTime);

        lfo.connect(lfoGain).connect(lp.frequency);

        const g1 = ctx.createGain();
        const g2 = ctx.createGain();
        const g3 = ctx.createGain();
        g1.gain.setValueAtTime(0.3, ctx.currentTime);
        g2.gain.setValueAtTime(0.4, ctx.currentTime);
        g3.gain.setValueAtTime(0.25, ctx.currentTime);

        osc1.connect(g1).connect(lp);
        osc2.connect(g2).connect(lp);
        osc3.connect(g3).connect(lp);
        
        lp.connect(mainGain);

        osc1.start();
        osc2.start();
        osc3.start();
        lfo.start();

        audioNodesRef.current = { osc1, osc2, osc3, lfo, lfoGain, lp, g1, g2, g3 };
      }
    } catch (err) {
      console.error("Web Audio initialization failed:", err);
    }
  }

  // Sync TimeLeft with Duration if Idle
  useEffect(() => {
    if (timerState === "idle") {
      setTimeLeft(timerDuration);
    }
  }, [timerDuration, timerState]);

  // Load Focus Sessions History
  useEffect(() => {
    if (user) {
      userService.getFocusSessions(user.id)
        .then(data => {
          setFocusHistory(data);
        })
        .catch(err => {
          console.error("Error loading focus sessions:", err);
          const saved = localStorage.getItem(`focus_history_${userId}`);
          if (saved) setFocusHistory(JSON.parse(saved));
        });
    } else {
      const saved = localStorage.getItem(`focus_history_guest`);
      if (saved) setFocusHistory(JSON.parse(saved));
    }
  }, [user, userId]);

  // Save focus history locally for guests
  useEffect(() => {
    if (!user) {
      localStorage.setItem(`focus_history_guest`, JSON.stringify(focusHistory));
    }
  }, [focusHistory, user]);

  // Helper: Log Focus Session
  const currentFocusTitle = selectedTask ? selectedTask.title : customTaskTitle || "Quick Focus Session";

  const logSession = (completedStatus) => {
    const session = {
      taskTitle: currentFocusTitle,
      duration: timerDuration,
      completed: completedStatus,
      timestamp: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    };

    if (user) {
      userService.createFocusSession(user.id, session)
        .then(created => {
          setFocusHistory(prev => [created, ...prev]);
        })
        .catch(err => {
          console.error("Error saving focus session:", err);
          setFocusHistory(prev => [{ id: Date.now(), ...session }, ...prev]);
        });
    } else {
      setFocusHistory(prev => [{ id: Date.now(), ...session }, ...prev]);
    }

    awardXp(completedStatus ? 25 : 5, "Focus Session");
    triggerToast(completedStatus ? "🎯 Focus Session Completed! +25 XP" : "Focus session recorded.");
  };

  // Timer loop Effect
  useEffect(() => {
    if (timerState === "running") {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimerState("completed");
            setIsFocusing(false);
            logSession(true);

            // Native notification alert
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("🎯 Focus Session Complete!", {
                body: `Great job focusing on: "${currentFocusTitle}"!`,
                icon: "/favicon.svg"
              });
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerState, timerDuration, currentFocusTitle]);

  // Audio effects connection/cleanup
  useEffect(() => {
    if (selectedSound !== "off") {
      startSound(selectedSound, soundVolume);
    } else {
      stopSound();
    }
    return () => {
      stopSound();
    };
  }, [selectedSound]);

  // Adjust volume dynamically
  useEffect(() => {
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(soundVolume, audioContextRef.current.currentTime);
    }
  }, [soundVolume]);

  // Handle active session stop/reset details
  useEffect(() => {
    if (timerState === "completed" || timerState === "idle") {
      setSelectedSound("off");
    }
  }, [timerState]);

  // Lockout effect
  useEffect(() => {
    if (timerState === "running" && inAppLockout) {
      const handleBeforeUnload = (e) => {
        e.preventDefault();
        e.returnValue = "Focus mode is locked! Complete your session to leave.";
      };
      window.addEventListener("beforeunload", handleBeforeUnload);
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [timerState, inAppLockout]);

  // Sync Focus State to Parent Shell
  useEffect(() => {
    if (onFocusStateChange) {
      onFocusStateChange(timerState === "running");
    }
  }, [timerState, onFocusStateChange]);

  // Clean up AudioContext on unmount
  useEffect(() => {
    return () => {
      stopSound();
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      if (onFocusStateChange) {
        onFocusStateChange(false);
      }
    };
  }, [onFocusStateChange]);

  // --- Timer Handlers ---
  const handleStart = () => {
    if (!selectedTask && !customTaskTitle.trim()) {
      alert("Please select or write a focus task first!");
      return;
    }
    setIsFocusing(true);
    setTimerState("running");
  };

  const handlePause = () => {
    setTimerState("paused");
  };

  const handleReset = () => {
    if (timerState === "running" || timerState === "paused") {
      logSession(false);
    }
    setTimerState("idle");
    setIsFocusing(false);
    setTimeLeft(timerDuration);
  };

  const handleCompleteTask = () => {
    if (selectedTask && selectedTask.id) {
      completeTask(selectedTask.id);
    }
    handleReset();
    setSelectedTask(null);
    setCustomTaskTitle("");
  };

  const handleSelectTask = (task) => {
    setSelectedTask(task);
    setCustomTaskTitle("");
    setShowTaskDropdown(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your focus history?")) {
      if (user) {
        userService.clearFocusSessions(user.id)
          .then(() => {
            setFocusHistory([]);
            triggerToast("🗑️ Focus history cleared from cloud!");
          })
          .catch(err => {
            console.error("Error clearing focus history:", err);
            setFocusHistory([]);
          });
      } else {
        setFocusHistory([]);
      }
    }
  };

  // Circular progress stroke calculation
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = timerDuration ? circumference - (timeLeft / timerDuration) * circumference : 0;

  // Analytics Calculations
  const completedSessions = focusHistory.filter(s => s.completed);
  const totalMinutesFocused = completedSessions.reduce((acc, s) => acc + s.duration, 0);
  const totalSessionsCount = focusHistory.length;
  const completionRate = totalSessionsCount > 0 ? Math.round((completedSessions.length / totalSessionsCount) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%" }}>
      {/* Focus Mode Sub-tab Bar */}
      <div style={{ display: "flex", gap: 12, borderBottom: `1px solid ${BORDER}44`, paddingBottom: 12 }}>
        <button
          onClick={() => setFocusSubTab("timer")}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: focusSubTab === "timer" ? `${G}15` : "transparent",
            color: focusSubTab === "timer" ? G : MUTED,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            transition: "all 0.2s"
          }}
        >
          ⏱️ Focus Timer
        </button>
        <button
          onClick={() => setFocusSubTab("shields")}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            background: focusSubTab === "shields" ? `${G}15` : "transparent",
            color: focusSubTab === "shields" ? G : MUTED,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            transition: "all 0.2s"
          }}
        >
          🛡️ Focus Shields
        </button>
      </div>

      {focusSubTab === "shields" ? (
        <ShieldHub
          user={user}
          triggerToast={triggerToast}
          SURFACE={SURFACE}
          SURFACE2={SURFACE2}
          BORDER={BORDER}
          TEXT={TEXT}
          MUTED={MUTED}
          G={G}
          G2={G2}
        />
      ) : (
        <>
          {/* Dynamic Keyframes */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pulseRing1 {
          0% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.15); opacity: 0.2; }
          100% { transform: scale(1.35); opacity: 0; }
        }
        @keyframes pulseRing2 {
          0% { transform: scale(1); opacity: 0.35; }
          50% { transform: scale(1.25); opacity: 0.15; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes miniBarGrow {
          0%, 100% { height: 4px; }
          50% { height: 16px; }
        }
        @keyframes ambientFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes glowBreath {
          0%, 100% { filter: drop-shadow(0 0 10px ${G}33); }
          50% { filter: drop-shadow(0 0 25px ${G}77); }
        }
        @media (min-width: 850px) {
          .focus-layout-grid {
            grid-template-columns: 1.2fr 1fr !important;
          }
        }
      `}} />

      <div className="focus-layout-grid" style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 24,
        alignItems: "start",
        width: "100%"
      }}>
        
        {/* LEFT COLUMN: TIMER WORKSTATION */}
        <div style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 24,
          padding: "32px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxShadow: "0 15px 35px rgba(0,0,0,0.15)",
          position: "relative",
          overflow: "hidden"
        }}>
          {/* Ambient Background Radial Glow */}
          <div style={{
            position: "absolute",
            width: "350px",
            height: "350px",
            background: timerState === "running" ? `${G}15` : `${G}06`,
            filter: "blur(90px)",
            borderRadius: "50%",
            top: "10%",
            transition: "all 0.6s ease",
            pointerEvents: "none",
            zIndex: 1
          }} />

          {/* TIMER STATE: SETUP */}
          {timerState === "idle" && (
            <div style={{ zIndex: 10, width: "100%", maxWidth: "400px", display: "flex", flexDirection: "column", gap: 20, textAlign: "center" }}>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: TEXT }}>🎯 Enter Deep Focus</h2>
                <p style={{ color: MUTED, fontSize: 13, marginTop: 6 }}>Silence the noise, configure your space, and get things done.</p>
              </div>

              {/* Task Selector */}
              <div style={{ position: "relative", textAlign: "left" }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Focus Target</label>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Type custom focus task..."
                    value={customTaskTitle}
                    disabled={selectedTask !== null}
                    onChange={e => setCustomTaskTitle(e.target.value)}
                    style={{
                      flex: 1, padding: "12px 14px", borderRadius: 12,
                      border: `1px solid ${BORDER}`, background: SURFACE2,
                      color: TEXT, opacity: selectedTask ? 0.5 : 1, fontSize: 14
                    }}
                  />
                  <button
                    onClick={() => setShowTaskDropdown(!showTaskDropdown)}
                    style={{
                      padding: "12px 16px", borderRadius: 12,
                      border: `1px solid ${BORDER}`, background: SURFACE2,
                      color: TEXT, cursor: "pointer", fontWeight: 600, fontSize: 13,
                      display: "flex", alignItems: "center", gap: 6
                    }}
                  >
                    <span>📋</span>
                    <span>{selectedTask ? "Selected" : "Browse"}</span>
                  </button>
                </div>

                {selectedTask && (
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: `${G}15`, padding: "8px 12px", borderRadius: 8, marginTop: 8, border: `1px solid ${G}33` }}>
                    <span style={{ fontSize: 12, color: TEXT, fontWeight: 600 }}>Active: {selectedTask.title}</span>
                    <button
                      onClick={() => setSelectedTask(null)}
                      style={{ background: "none", border: "none", color: "#ef4444", fontSize: 12, cursor: "pointer", fontWeight: "bold" }}
                    >
                      Clear
                    </button>
                  </div>
                )}

                {showTaskDropdown && (
                  <div style={{
                    position: "absolute", top: "100%", left: 0, right: 0,
                    background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 12,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.3)", zIndex: 50,
                    maxHeight: "180px", overflowY: "auto", marginTop: 6
                  }}>
                    <div style={{ padding: "8px 12px", borderBottom: `1px solid ${BORDER}`, fontSize: 11, fontWeight: "bold", color: MUTED }}>Select from Active Tasks:</div>
                    {tasks.filter(t => !t.completed).length === 0 ? (
                      <div style={{ padding: "12px", fontSize: 12, color: MUTED, textAlign: "center" }}>No active tasks found. Type a custom focus task!</div>
                    ) : (
                      tasks.filter(t => !t.completed).map(task => (
                        <button
                          key={task.id}
                          onClick={() => handleSelectTask(task)}
                          style={{
                            width: "100%", padding: "10px 14px", border: "none", borderBottom: `1px solid ${BORDER}44`,
                            background: "transparent", color: TEXT, textAlign: "left", cursor: "pointer",
                            fontSize: 13, transition: "background 0.15s"
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = SURFACE2}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                        >
                          {task.title}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Preset Durations */}
              <div style={{ textAlign: "left" }}>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 8 }}>Session Length</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                  {[15, 25, 50, 90].map(mins => (
                    <button
                      key={mins}
                      onClick={() => setTimerDuration(mins * 60)}
                      style={{
                        padding: "10px 6px", borderRadius: 12,
                        border: `1px solid ${timerDuration === mins * 60 ? G : BORDER}`,
                        background: timerDuration === mins * 60 ? `${G}15` : SURFACE2,
                        color: timerDuration === mins * 60 ? G : TEXT,
                        fontWeight: 700, cursor: "pointer", fontSize: 13,
                        transition: "all 0.2s"
                      }}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              {/* Hard Lockout Setting */}
              <div style={{ textAlign: "left", display: "flex", alignItems: "center", gap: 10, background: SURFACE2, padding: 12, borderRadius: 10, border: `1px solid ${BORDER}88`, marginTop: 6 }}>
                <input
                  type="checkbox"
                  id="lockoutCheckbox"
                  checked={hardLockout}
                  onChange={(e) => setHardLockout(e.target.checked)}
                  style={{ width: 18, height: 18, accentColor: G, cursor: "pointer" }}
                />
                <div style={{ cursor: "pointer" }} onClick={() => setHardLockout(!hardLockout)}>
                  <label htmlFor="lockoutCheckbox" style={{ fontSize: 12, color: TEXT, fontWeight: 700, display: "block", cursor: "pointer" }}>Enforce Lockout Mode 🛡️</label>
                  <span style={{ fontSize: 10, color: MUTED, display: "block", marginTop: 2 }}>Locks the screen and prevents route navigation during focus.</span>
                </div>
              </div>

              <button
                onClick={handleStart}
                style={{
                  padding: "16px", borderRadius: 14, border: "none",
                  background: `linear-gradient(135deg, ${G}, ${G2 || G})`,
                  color: "#000", fontWeight: 800, fontSize: 15, cursor: "pointer",
                  marginTop: 10, boxShadow: `0 8px 25px ${G}33`,
                  transition: "transform 0.2s ease"
                }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
                onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
              >
                🚀 Start Focus Session
              </button>
            </div>
          )}

          {/* TIMER STATE: ACTIVE */}
          {timerState !== "idle" && timerState !== "completed" && (
            <div style={{ zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, width: "100%", maxWidth: "400px" }}>
              
              <div style={{ textAlign: "center" }}>
                <span style={{
                  fontSize: 10, color: G, textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700,
                  background: `${G}15`, padding: "4px 10px", borderRadius: 20, border: `1px solid ${G}33`
                }}>
                  {timerState === "running" ? "⚡ Active Focus Flow" : "⏸️ Session Paused"}
                </span>
                <h2 style={{ fontSize: 20, color: TEXT, fontWeight: 800, marginTop: 12, textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: 300 }}>
                  {currentFocusTitle}
                </h2>
              </div>

              {/* Timer SVG Circle Area with Concentric Pulsing Rings */}
              <div style={{
                position: "relative", width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center",
                animation: timerState === "running" ? "ambientFloat 6s infinite ease-in-out" : "none"
              }}>
                {/* Concentric Pulsing Rings */}
                {timerState === "running" && (
                  <>
                    <div style={{
                      position: "absolute", width: 220, height: 220, borderRadius: "50%",
                      border: `2px solid ${G}`, animation: "pulseRing1 3s infinite ease-out", pointerEvents: "none"
                    }} />
                    <div style={{
                      position: "absolute", width: 220, height: 220, borderRadius: "50%",
                      border: `1px solid ${G2 || G}`, animation: "pulseRing2 4s infinite ease-out", pointerEvents: "none", animationDelay: "1.5s"
                    }} />
                  </>
                )}

                <svg width="220" height="220" viewBox="0 0 200 200" style={{ transform: "rotate(-90deg)", filter: timerState === "running" ? `drop-shadow(0 0 8px ${G}33)` : "none" }}>
                  <circle cx="100" cy="100" r={radius} fill="none" stroke={BORDER} strokeWidth="6" />
                  <circle
                    cx="100" cy="100" r={radius} fill="none" stroke={G} strokeWidth="6"
                    strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round"
                    style={{ transition: "stroke-dashoffset 1s linear" }}
                  />
                </svg>

                <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <span style={{ fontSize: 40, fontWeight: 800, color: TEXT, fontFamily: "monospace", letterSpacing: "-0.5px" }}>
                    {formatTime(timeLeft)}
                  </span>
                  <span style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", marginTop: 4, letterSpacing: "1px" }}>Remaining</span>
                </div>
              </div>

              {/* Control Deck */}
              <div style={{ display: "flex", gap: 12, width: "100%" }}>
                {timerState === "running" ? (
                  <button
                    onClick={handlePause}
                    style={{
                      flex: 1, padding: "14px", borderRadius: 12, border: `1px solid ${BORDER}`,
                      background: SURFACE2, color: TEXT, fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                    }}
                  >
                    <span>⏸️</span> Pause
                  </button>
                ) : (
                  <button
                    onClick={handleStart}
                    style={{
                      flex: 1, padding: "14px", borderRadius: 12, border: "none",
                      background: G, color: "#000", fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                    }}
                  >
                    <span>▶️</span> Resume
                  </button>
                )}
                
                <button
                  onClick={handleReset}
                  style={{
                    flex: 1, padding: "14px", borderRadius: 12, border: `1px solid ${BORDER}`,
                    background: "transparent", color: MUTED, fontWeight: 700, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                  onMouseLeave={e => e.currentTarget.style.color = MUTED}
                >
                  <span>🔄</span> Reset
                </button>
              </div>
            </div>
          )}

          {/* TIMER STATE: COMPLETED */}
          {timerState === "completed" && (
            <div style={{ zIndex: 10, textAlign: "center", display: "flex", flexDirection: "column", gap: 20, alignItems: "center", maxWidth: "350px" }}>
              <div style={{ fontSize: 64, animation: "glowBreath 3s infinite ease-in-out" }}>🏆</div>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, color: G }}>Flow State Achieved!</h2>
                <p style={{ color: MUTED, fontSize: 13, marginTop: 6 }}>
                  You dedicated <strong>{Math.round(timerDuration / 60)} minutes</strong> to <strong>{currentFocusTitle}</strong>. Exceptional work.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", marginTop: 10 }}>
                <button
                  onClick={handleCompleteTask}
                  style={{
                    padding: "14px", borderRadius: 12, border: "none",
                    background: `linear-gradient(135deg, ${G}, ${G2 || G})`,
                    color: "#000", fontWeight: 700, cursor: "pointer",
                    boxShadow: `0 4px 15px ${G}44`
                  }}
                >
                  ✓ Complete Task
                </button>
                <button
                  onClick={handleReset}
                  style={{
                    padding: "14px", borderRadius: 12, border: `1px solid ${BORDER}`,
                    background: SURFACE2, color: TEXT, fontWeight: 600, cursor: "pointer"
                  }}
                >
                  Start New Session
                </button>
              </div>
            </div>
          )}

          {/* AMBIENT FOCUS SOUND CONTROLLER */}
          <div style={{
            width: "100%",
            borderTop: `1px solid ${BORDER}aa`,
            marginTop: 32,
            paddingTop: 24,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            zIndex: 10
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>🎧</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: TEXT, textTransform: "uppercase", letterSpacing: "0.5px" }}>Focus Sound Machine</span>
              </div>
              
              {/* Audio Visualizer animation */}
              {selectedSound !== "off" && (
                <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 16, width: 22 }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} style={{
                      width: 2,
                      backgroundColor: G,
                      borderRadius: 1,
                      height: 4,
                      animation: `miniBarGrow 0.8s infinite ease-in-out`,
                      animationDelay: `${i * 0.12}s`
                    }} />
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 12, alignItems: "center" }}>
              <select
                value={selectedSound}
                onChange={e => setSelectedSound(e.target.value)}
                style={{
                  padding: "10px 12px", borderRadius: 10,
                  border: `1px solid ${BORDER}`, background: SURFACE2,
                  color: TEXT, fontSize: 13, outline: "none", cursor: "pointer"
                }}
              >
                <option value="off">🔇 Audio: Off</option>
                <option value="brown">🟫 Deep Brown Noise</option>
                <option value="binaural">⚡ Binaural Beats (40Hz)</option>
                <option value="zen">🧘 Zen Ambient Pad</option>
              </select>

              {/* Volume Slider */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 4px" }}>
                <span style={{ fontSize: 12, color: MUTED }}>🔈</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundVolume}
                  onChange={e => setSoundVolume(parseFloat(e.target.value))}
                  style={{
                    flex: 1, accentColor: G, cursor: "pointer", height: 4, borderRadius: 2, outline: "none"
                  }}
                />
                <span style={{ fontSize: 12, color: MUTED }}>🔊</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: HISTORY & ANALYTICS */}
        <div style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 24,
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          boxShadow: "0 15px 35px rgba(0,0,0,0.15)"
        }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>📊 Focus Station Logs</h3>
            <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>Track your session metrics and daily productivity focus cycles.</p>
          </div>

          {/* Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            <div style={{ background: SURFACE2, padding: "12px 8px", borderRadius: 14, border: `1px solid ${BORDER}88`, textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, marginBottom: 4 }}>Total Time</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: G }}>{totalMinutesFocused}m</div>
            </div>
            <div style={{ background: SURFACE2, padding: "12px 8px", borderRadius: 14, border: `1px solid ${BORDER}88`, textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, marginBottom: 4 }}>Completed</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: TEXT }}>{completedSessions.length}</div>
            </div>
            <div style={{ background: SURFACE2, padding: "12px 8px", borderRadius: 14, border: `1px solid ${BORDER}88`, textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, marginBottom: 4 }}>Success Rate</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: completionRate >= 70 ? "#22c55e" : completionRate >= 40 ? "#eab308" : MUTED }}>{completionRate}%</div>
            </div>
          </div>

          {/* History Feed */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>Recent Activity</span>
              {focusHistory.length > 0 && (
                <button
                  onClick={clearHistory}
                  style={{ background: "none", border: "none", color: "#ef4444", fontSize: 11, cursor: "pointer", fontWeight: 600 }}
                >
                  Clear Logs
                </button>
              )}
            </div>

            <div style={{
              display: "flex", flexDirection: "column", gap: 10, overflowY: "auto", maxHeight: "250px", paddingRight: 4
            }}>
              {focusHistory.length === 0 ? (
                <div style={{
                  padding: "40px 10px", border: `1px dashed ${BORDER}`, borderRadius: 14,
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 10
                }}>
                  <span style={{ fontSize: 24 }}>⏳</span>
                  <span style={{ fontSize: 12, color: MUTED, textAlign: "center" }}>No logs recorded yet. Start your first session to see logs!</span>
                </div>
              ) : (
                focusHistory.map(log => (
                  <div
                    key={log.id}
                    style={{
                      background: SURFACE2, border: `1px solid ${BORDER}66`, borderRadius: 12,
                      padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center",
                      transition: "transform 0.2s"
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, maxWidth: "70%" }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: TEXT, textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                        {log.taskTitle}
                      </span>
                      <span style={{ fontSize: 10, color: MUTED }}>
                        ⏱️ {log.duration} min • {log.timestamp}
                      </span>
                    </div>

                    <span style={{
                      fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                      padding: "3px 8px", borderRadius: 8,
                      background: log.completed ? "#22c55e1c" : "#ef44441c",
                      color: log.completed ? "#22c55e" : "#ef4444",
                      border: `1px solid ${log.completed ? "#22c55e33" : "#ef444433"}`
                    }}>
                      {log.completed ? "Success" : "Aborted"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {timerState === "running" && hardLockout && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(10, 10, 16, 0.97)",
          backdropFilter: "blur(24px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 99999,
          padding: 24
        }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, maxWidth: 440, textAlign: "center" }}>
            <span style={{ fontSize: 48 }}>🛡️</span>
            <h2 style={{ fontSize: 22, fontWeight: 900, color: "#fff", letterSpacing: "-0.02em", margin: 0 }}>FOCUS MODE LOCKOUT ACTIVE</h2>
            <p style={{ fontSize: 13, color: MUTED, lineHeight: 1.6, margin: 0 }}>
              Deep work parameters are currently active. Sidebars and outer routes have been locked out to prevent distractions. Protect your streak!
            </p>
            
            <div style={{ fontSize: 48, fontWeight: 900, color: G, fontFamily: "monospace", margin: "10px 0" }}>
              {formatTime(timeLeft)}
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, background: `${G}15`, padding: "8px 16px", borderRadius: 8, border: `1px solid ${G}33` }}>
              Target Task: "{currentFocusTitle}"
            </div>

            <button
              onClick={() => {
                const abort = window.confirm("Are you sure you want to trigger an Emergency Abort? You will forfeit -50 XP penalty!");
                if (abort) {
                  handleReset();
                  awardXp(-50, "Emergency Focus Abort");
                  triggerToast("💥 Emergency Focus Abort! Penalty -50 XP applied.");
                }
              }}
              style={{
                marginTop: 20,
                padding: "10px 20px",
                borderRadius: 8,
                border: "none",
                background: "#ef444422",
                color: "#ef4444",
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer"
              }}
            >
              ⚠️ Emergency Abort (Forfeit -50 XP)
            </button>
          </div>
        </div>
      )}

      </>
      )}
    </div>
  );
}
