/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useRef } from "react";
import supabase from "../../services/supabase";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { useUser } from "../../context/UserContext";
import useHabits from "../../hooks/useHabits";

export default function GpsRunTracker() {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G, G2 } = useTheme();
  const { user } = useAuth();
  const { awardXp, triggerToast } = useUser();
  const { habits, completeHabitForToday } = useHabits();

  const awardXP = (amt) => awardXp(amt, "GPS Run");
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [route, setRoute] = useState([]);
  const [distance, setDistance] = useState(0); // in kilometers
  const [elapsedTime, setElapsedTime] = useState(0); // in seconds
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);

  const userId = user?.id || "guest";
  const [runHistory, setRunHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(`run_history_${userId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const formatPaceFromSeconds = (secs, kms) => {
    if (!kms || kms === 0) return "0:00";
    const totalMins = secs / 60;
    const paceDecimal = totalMins / kms;
    const paceMins = Math.floor(paceDecimal);
    const paceSecs = Math.round((paceDecimal - paceMins) * 60);
    return `${paceMins}:${String(paceSecs).padStart(2, "0")}`;
  };

  // Sync / Load Run History from Database with Caching fallback
  useEffect(() => {
    if (!user || user.id === "guest") return;
    const fetchRunHistory = async () => {
      try {
        const { data, error } = await supabase
          .from("gps_activities")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (data) {
          const formatted = data.map(r => ({
            id: r.id,
            distance: parseFloat(Number(r.distance_km).toFixed(2)),
            duration: r.duration_seconds,
            pace: formatPaceFromSeconds(r.duration_seconds, Number(r.distance_km)),
            timestamp: new Date(r.created_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            }),
            route: r.route
          }));
          setRunHistory(formatted);
          localStorage.setItem(`run_history_${user.id}`, JSON.stringify(formatted));
        }
      } catch (err) {
        console.warn("Could not load runs from Supabase:", err.message);
      }
    };
    fetchRunHistory();
  }, [user]);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const routePolylineRef = useRef(null);
  const currentMarkerRef = useRef(null);
  const watchIdRef = useRef(null);
  const timerRef = useRef(null);
  const simulationRef = useRef(null);

  // Dynamic Leaflet Injection
  useEffect(() => {
    // Check if Leaflet is already on the window
    if (window.L) {
      setLeafletLoaded(true);
      return;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);

    return () => {
      // Clean up Leaflet on unmount if it was added
      try {
        document.head.removeChild(link);
        document.head.removeChild(script);
      } catch {
        // ignore
      }
    };
  }, []);

  // Save run history to localStorage
  useEffect(() => {
    localStorage.setItem(`run_history_${userId}`, JSON.stringify(runHistory));
  }, [runHistory, userId]);

  // Leaflet Map Initialization
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current || mapInstanceRef.current) return;

    // Default coords (Central Park, NY)
    const initialLat = lat || 40.785091;
    const initialLng = lng || -73.968285;

    try {
      const L = window.L;
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false
      }).setView([initialLat, initialLng], 15);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

      mapInstanceRef.current = map;
      routePolylineRef.current = L.polyline([], { color: G, weight: 5, opacity: 0.85 }).addTo(map);
      
      // Dynamic fix for leaflet container layout rendering bugs
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 300);

    } catch (err) {
      console.error("Leaflet map initialization failed: ", err);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        routePolylineRef.current = null;
        currentMarkerRef.current = null;
      }
    };
  }, [leafletLoaded]);

  // Timer Core logic
  useEffect(() => {
    if (isTracking) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking]);

  // Distance calculator using Haversine formula
  const getDistanceFromLatLonInKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Live Position GPS Watcher
  const startGpsTracking = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser!");
      return;
    }

    setRoute([]);
    setDistance(0);
    setElapsedTime(0);
    setIsTracking(true);
    setIsSimulating(false);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLat(latitude);
        setLng(longitude);
        updateMapLocation(latitude, longitude);
      },
      (err) => console.error(err),
      { enableHighAccuracy: true }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        // Skip low accuracy or static jitter points
        if (accuracy > 50) return; 

        setLat(latitude);
        setLng(longitude);
        handleNewCoordinates(latitude, longitude);
      },
      (err) => console.error("GPS Watch Error: ", err),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Simulated Jog generator
  const startSimulationTracking = () => {
    setRoute([]);
    setDistance(0);
    setElapsedTime(0);
    setIsTracking(true);
    setIsSimulating(true);

    // Initial simulated coords (Central Park Reservoir)
    let currentLat = 40.785091;
    let currentLng = -73.968285;
    
    setLat(currentLat);
    setLng(currentLng);
    updateMapLocation(currentLat, currentLng);

    let angle = 0;

    simulationRef.current = setInterval(() => {
      // Simulate running in an approximate circle (Central Park route)
      angle += 0.08;
      const speedOffset = 0.00015 + (Math.random() * 0.00005); // Simulated step distance
      currentLat += Math.sin(angle) * speedOffset;
      currentLng += Math.cos(angle) * speedOffset * 1.3;

      setLat(currentLat);
      setLng(currentLng);
      handleNewCoordinates(currentLat, currentLng);
    }, 2000);
  };

  const handleNewCoordinates = (newLat, newLng) => {
    const newPoint = [newLat, newLng];
    
    setRoute(prev => {
      const nextRoute = [...prev, newPoint];
      if (prev.length > 0) {
        const last = prev[prev.length - 1];
        const distDiff = getDistanceFromLatLonInKm(last[0], last[1], newLat, newLng);
        // Only count movements over 3 meters to filters noise
        if (distDiff > 0.003) {
          setDistance(d => d + distDiff);
        }
      }
      return nextRoute;
    });

    updateMapLocation(newLat, newLng);
  };

  const updateMapLocation = (newLat, newLng) => {
    const L = window.L;
    if (!L || !mapInstanceRef.current) return;

    const coords = [newLat, newLng];
    mapInstanceRef.current.setView(coords, 16);

    // Update Polyline
    if (routePolylineRef.current) {
      routePolylineRef.current.addLatLng(coords);
    }

    // Update marker
    if (!currentMarkerRef.current) {
      currentMarkerRef.current = L.marker(coords).addTo(mapInstanceRef.current);
    } else {
      currentMarkerRef.current.setLatLng(coords);
    }
  };

  const stopTracking = () => {
    setIsTracking(false);

    // Clear GPS watcher
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    // Clear simulation timer
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
      simulationRef.current = null;
    }
  };

  const handleSaveRun = async () => {
    stopTracking();

    if (distance <= 0.05) {
      alert("Activity too short to record! Must run at least 50 meters.");
      handleCancel();
      return;
    }

    const paceStr = formatPace();
    const totalMins = elapsedTime / 60;
    const avgPaceDecimal = distance > 0 ? parseFloat((totalMins / distance).toFixed(2)) : 0;
    const formattedRoute = route.map(p => ({ lat: p[0], lng: p[1] }));

    const runData = {
      id: Date.now(),
      distance: parseFloat(distance.toFixed(2)),
      duration: elapsedTime,
      pace: paceStr,
      timestamp: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      route: formattedRoute
    };

    setRunHistory(prev => [runData, ...prev]);
    localStorage.setItem(`run_history_${userId}`, JSON.stringify([runData, ...runHistory]));

    if (user && user.id !== "guest") {
      try {
        const { error } = await supabase.from("gps_activities").insert([{
          user_id: user.id,
          distance_km: parseFloat(distance.toFixed(2)),
          duration_seconds: elapsedTime,
          calories: estimatedCalories,
          avg_pace: avgPaceDecimal,
          route: formattedRoute
        }]);
        if (error) throw error;
      } catch (err) {
        console.warn("Could not save GPS run to Supabase: ", err.message);
      }
    }

    // Award XP
    awardXP(120);

    // Auto-complete matching Running habits
    let habitsChecked = 0;
    habits.forEach(h => {
      const title = h.title?.toLowerCase() || h.habit_name?.toLowerCase() || "";
      if ((title.includes("run") || title.includes("jog") || title.includes("cardio") || title.includes("treadmill")) && !h.completed) {
        completeHabitForToday(h.id || h.habit_id);
        habitsChecked++;
      }
    });

    if (habitsChecked > 0) {
      triggerToast(`🏃‍♂️ Sync Success! Saved run and auto-completed ${habitsChecked} Fitness habits. +120 XP!`);
    } else {
      triggerToast(`🏃‍♂️ Run Saved! Recorded ${runData.distance} km activity. +120 XP!`);
    }

    handleCancel();
  };

  const handleCancel = () => {
    stopTracking();
    setRoute([]);
    setDistance(0);
    setElapsedTime(0);
    setIsSimulating(false);

    // Clear map drawings
    if (routePolylineRef.current) {
      routePolylineRef.current.setLatLngs([]);
    }
    if (currentMarkerRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(currentMarkerRef.current);
      currentMarkerRef.current = null;
    }
  };

  const formatPace = () => {
    if (distance === 0) return "0:00";
    const totalMins = elapsedTime / 60;
    const paceDecimal = totalMins / distance;
    const paceMins = Math.floor(paceDecimal);
    const paceSecs = Math.round((paceDecimal - paceMins) * 60);
    return `${paceMins}:${String(paceSecs).padStart(2, "0")}`;
  };

  const formatTime = (totalSeconds) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs > 0 ? String(hrs).padStart(2, "0") + ":" : ""}${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const clearHistory = async () => {
    if (window.confirm("Are you sure you want to clear your run history?")) {
      setRunHistory([]);
      localStorage.removeItem(`run_history_${userId}`);
      if (user && user.id !== "guest") {
        try {
          const { error } = await supabase.from("gps_activities").delete().eq("user_id", user.id);
          if (error) throw error;
        } catch (err) {
          console.warn("Could not clear GPS activities in database:", err.message);
        }
      }
    }
  };

  const estimatedCalories = Math.round(distance * 70 * 1.03); // Weight estimate 70kg

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: "100%" }}>
      {/* Dynamic Grid */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 850px) {
          .run-layout-grid {
            grid-template-columns: 1.3fr 0.9fr !important;
          }
        }
        .leaflet-container {
          font-family: inherit;
        }
      `}} />

      <div className="run-layout-grid" style={{
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: 24,
        alignItems: "start",
        width: "100%"
      }}>
        
        {/* LEFT COLUMN: MAP & TRACKER PANEL */}
        <div style={{
          background: SURFACE,
          border: `1px solid ${BORDER}`,
          borderRadius: 24,
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          boxShadow: "0 15px 35px rgba(0,0,0,0.15)",
          position: "relative"
        }}>
          <div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>🏃‍♂️ GPS Activity Tracker</h2>
            <p style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>Track your outdoor run, jog, or stroll live via device location services.</p>
          </div>

          {/* Leaflet Map Area */}
          <div style={{ position: "relative", width: "100%", height: "300px", borderRadius: 16, overflow: "hidden", border: `1px solid ${BORDER}` }}>
            {!leafletLoaded && (
              <div style={{
                position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                background: SURFACE2, display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 12, color: MUTED
              }}>
                <span style={{ fontSize: 24 }}>🗺️</span>
                <span style={{ fontSize: 12 }}>Loading Leaflet Maps engine...</span>
              </div>
            )}
            <div id="run-map" ref={mapContainerRef} style={{ width: "100%", height: "100%", zIndex: 1 }} />
            
            {/* Overlay coordinate tags */}
            {lat && lng && (
              <div style={{
                position: "absolute", bottom: 10, left: 10, zIndex: 10,
                background: "rgba(0, 0, 0, 0.75)", backdropFilter: "blur(4px)",
                padding: "6px 10px", borderRadius: 8, fontSize: 10, color: "#fff",
                border: "1px solid rgba(255,255,255,0.15)", fontFamily: "monospace"
              }}>
                GPS: {lat.toFixed(6)}, {lng.toFixed(6)}
              </div>
            )}
          </div>

          {/* Active Run Stats Bar */}
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12,
            background: SURFACE2, borderRadius: 16, padding: "16px 12px", border: `1px solid ${BORDER}66`
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>Distance</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: G }}>{distance.toFixed(2)} <span style={{ fontSize: 11, fontWeight: 600 }}>KM</span></div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>Time</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: TEXT }}>{formatTime(elapsedTime)}</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>Pace</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: TEXT }}>{formatPace()} <span style={{ fontSize: 10, fontWeight: 600, color: MUTED }}>/km</span></div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>Calories</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: TEXT }}>{estimatedCalories} <span style={{ fontSize: 10, fontWeight: 600, color: MUTED }}>kcal</span></div>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {!isTracking ? (
              <>
                <button
                  onClick={startGpsTracking}
                  style={{
                    flex: 1, minWidth: "150px", padding: "14px", borderRadius: 12, border: "none",
                    background: `linear-gradient(135deg, ${G}, ${G2 || G})`,
                    color: "#000", fontWeight: 800, fontSize: 14, cursor: "pointer",
                    boxShadow: `0 4px 15px ${G}33`, display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                  }}
                >
                  <span>🛰️</span> Start GPS Run
                </button>
                <button
                  onClick={startSimulationTracking}
                  style={{
                    flex: 1, minWidth: "150px", padding: "14px", borderRadius: 12, border: `1px solid ${BORDER}`,
                    background: SURFACE2, color: TEXT, fontWeight: 700, fontSize: 14, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                  }}
                >
                  <span>🕹️</span> Simulate Jog
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSaveRun}
                  style={{
                    flex: 2, minWidth: "150px", padding: "14px", borderRadius: 12, border: "none",
                    background: "#22c55e", color: "#000", fontWeight: 800, fontSize: 14, cursor: "pointer",
                    boxShadow: "0 4px 15px rgba(34, 197, 94, 0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                  }}
                >
                  <span>💾</span> Complete & Save Run
                </button>
                <button
                  onClick={handleCancel}
                  style={{
                    flex: 1, minWidth: "100px", padding: "14px", borderRadius: 12, border: `1px solid ${BORDER}`,
                    background: "transparent", color: "#ef4444", fontWeight: 700, fontSize: 14, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8
                  }}
                >
                  <span>✖</span> Reset
                </button>
              </>
            )}
          </div>
          
          {isSimulating && (
            <div style={{
              background: `${G}15`, border: `1px solid ${G}33`, borderRadius: 12, padding: "10px 14px",
              display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: TEXT
            }}>
              <span style={{ animation: "miniBarGrow 0.6s infinite", fontSize: 14 }}>⚙️</span>
              <span><strong>Sandbox Run Simulation Active:</strong> generating coordinate increments around Central Park reservoir. Excellent for testing route drawing without walking outside!</span>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RUN LOGS HISTORY */}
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
            <h3 style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>🏃‍♂️ Recorded Activities</h3>
            <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>Historical logs of your GPS tracking runs synced to the database.</p>
          </div>

          {/* History Listing */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>Activity Logs</span>
              {runHistory.length > 0 && (
                <button
                  onClick={clearHistory}
                  style={{ background: "none", border: "none", color: "#ef4444", fontSize: 11, cursor: "pointer", fontWeight: 600 }}
                >
                  Clear History
                </button>
              )}
            </div>

            <div style={{
              display: "flex", flexDirection: "column", gap: 10, overflowY: "auto", maxHeight: "350px", paddingRight: 4
            }}>
              {runHistory.length === 0 ? (
                <div style={{
                  padding: "50px 10px", border: `1px dashed ${BORDER}`, borderRadius: 14,
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 12
                }}>
                  <span style={{ fontSize: 28 }}>📍</span>
                  <span style={{ fontSize: 12, color: MUTED, textAlign: "center" }}>No runs recorded yet. Enable GPS and hit the street!</span>
                </div>
              ) : (
                runHistory.map(run => (
                  <div
                    key={run.id}
                    style={{
                      background: SURFACE2, border: `1px solid ${BORDER}66`, borderRadius: 14,
                      padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center"
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 800, color: TEXT }}>
                        {run.distance} KM Run
                      </span>
                      <span style={{ fontSize: 10, color: MUTED }}>
                        🕒 {run.timestamp}
                      </span>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: G }}>⏱️ {formatTime(run.duration)}</div>
                      <div style={{ fontSize: 10, color: MUTED }}>Pace: {run.pace} /km</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
