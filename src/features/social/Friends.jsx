/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";
import { useUser } from "../../context/UserContext";
import { useAuth } from "../../context/AuthContext";
import { userService } from "../../services/userService";

import Card from "../../components/common/Card";
import Button from "../../components/common/Button";

export default function Friends() {
  const { SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const { triggerToast, countryCode, languageCode, xp, profileName } = useUser();
  const { user } = useAuth();

  const [leaderboard, setLeaderboard] = useState([]);
  const [suggestedPeers, setSuggestedPeers] = useState([]);

  const defaultFriends = [
    { name: profileName || "You", streak: 5, lv: Math.floor(xp / 1000) + 1, category: "Wellness" },
    { name: "Ajay", streak: 17, lv: 12, category: "Fitness" },
    { name: "Rohan", streak: 13, lv: 8, category: "Productivity" },
    { name: "Rahul", streak: 8, lv: 5, category: "Learning" },
  ];

  const groups = [
    { id: 1, name: "5 AM Club", members: 42, activeStreak: 12 },
    { id: 2, name: "Daily Gym Rats", members: 19, activeStreak: 6 },
    { id: 3, name: "100 Days of Code", members: 88, activeStreak: 24 }
  ];

  const candidatePeers = [
    { name: "John", countryCode: "US", languageCode: "en", goal: "Build Muscle", xp: 1200, stateCode: "CA" },
    { name: "Sarah", countryCode: "US", languageCode: "en", goal: "Lose Weight", xp: 950, stateCode: "TX" },
    { name: "Amit", countryCode: "IN", languageCode: "hi", goal: "Build Muscle", xp: 1800, stateCode: "GJ" },
    { name: "Priya", countryCode: "IN", languageCode: "hi", goal: "Stay Healthy", xp: 1100, stateCode: "MH" },
    { name: "Carlos", countryCode: "ES", languageCode: "es", goal: "Lose Weight", xp: 1300, stateCode: "MD" },
    { name: "Maximilian", countryCode: "DE", languageCode: "de", goal: "Build Muscle", xp: 2100, stateCode: "BY" },
    { name: "Sophia", countryCode: "DE", languageCode: "de", goal: "Stay Healthy", xp: 800, stateCode: "BE" },
    { name: "Pierre", countryCode: "FR", languageCode: "fr", goal: "Build Muscle", xp: 1450, stateCode: "IF" },
    { name: "Thiago", countryCode: "BR", languageCode: "pt", goal: "Stay Healthy", xp: 1050, stateCode: "SP" },
    { name: "Yuki", countryCode: "JP", languageCode: "ja", goal: "Lose Weight", xp: 1600, stateCode: "TK" },
    { name: "Fatima", countryCode: "AE", languageCode: "ar", goal: "Stay Healthy", xp: 1150, stateCode: "DU" },
    { name: "Dmitry", countryCode: "RU", languageCode: "ru", goal: "Build Muscle", xp: 1550, stateCode: "MC" }
  ];

  useEffect(() => {
    if (user) {
      userService.getLeaderboard()
        .then(profiles => {
          // Format registered database profiles into leaderboard layout
          const formatted = profiles.map((p, idx) => ({
            name: p.name || "Anonymous Monks",
            streak: Math.max(1, Math.round(p.xp / 400) + (idx % 3)), // Dynamic streak heuristic
            lv: Math.floor(p.xp / 1000) + 1,
            category: idx % 3 === 0 ? "Fitness" : idx % 3 === 1 ? "Productivity" : "Learning"
          }));
          setLeaderboard(formatted);

          // Build suggestions from actual registered profiles
          const peers = profiles
            .filter(p => p.name !== profileName)
            .map(p => {
              let score = 20; // Base score
              if (p.countryCode === countryCode) score += 20;
              if (p.languageCode === languageCode) score += 20;
              if (Math.abs(p.xp - xp) < 500) score += 15;
              return {
                name: p.name || "Anonymous Monks",
                countryCode: p.countryCode,
                languageCode: p.languageCode,
                goal: "Stay Healthy",
                xp: p.xp,
                score
              };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
          
          if (peers.length > 0) {
            setSuggestedPeers(peers);
          } else {
            // Fallback suggestions
            const fallbackPeers = candidatePeers
              .map(p => {
                let score = 20;
                if (p.countryCode === countryCode) score += 20;
                if (p.languageCode === languageCode) score += 20;
                if (Math.abs(p.xp - xp) < 500) score += 15;
                return { ...p, score };
              })
              .sort((a, b) => b.score - a.score)
              .slice(0, 3);
            setSuggestedPeers(fallbackPeers);
          }
        })
        .catch(err => {
          console.error("Error fetching leaderboard:", err);
          setLeaderboard(defaultFriends);
        });
    } else {
      setLeaderboard(defaultFriends);

      const fallbackPeers = candidatePeers
        .map(p => {
          let score = 20;
          if (p.countryCode === countryCode) score += 20;
          if (p.languageCode === languageCode) score += 20;
          if (Math.abs(p.xp - xp) < 500) score += 15;
          return { ...p, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      setSuggestedPeers(fallbackPeers);
    }
  }, [user, xp, countryCode, languageCode, profileName]);

  const [inviteEmail, setInviteEmail] = useState("");

  const handleSendInvite = () => {
    if (!inviteEmail) return;
    triggerToast(`✉️ Invite sent to ${inviteEmail}!`);
    setInviteEmail("");
  };

  const handleJoinGroup = (gName) => {
    triggerToast(`🎉 Joined accountability group: ${gName}`);
  };

  const handleConnectPeer = (pName) => {
    triggerToast(`🔗 Request sent to co-pilot partner: ${pName}!`);
  };

  return (
    <div className="fade-in" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, paddingBottom: 60 }}>
      {/* Left Column: Leaderboard & Accountability Groups */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        
        {/* Streak Leaderboard */}
        <Card>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: TEXT, marginBottom: 14 }}>🏆 Accountability Leaderboard</h2>
          <p style={{ fontSize: 11, color: MUTED, marginBottom: 16 }}>Compete with friends on weekly consistency streaks</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {leaderboard.map((f, i) => (
              <div
                key={f.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "14px 20px",
                  background: SURFACE2,
                  borderRadius: 12,
                  border: `1px solid ${BORDER}33`
                }}
              >
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: i === 0 ? G : i === 1 ? "#ffd166" : MUTED, display: "flex", alignItems: "center", justifyContent: "center", color: "#000", fontWeight: 800, fontSize: 13 }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <strong style={{ fontSize: 14, color: TEXT }}>{f.name}</strong>
                    <span style={{ fontSize: 11, color: MUTED }}>Lv.{f.lv} · {f.category} focus</span>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 18 }}>🔥</span>
                  <strong style={{ fontSize: 16, color: G }}>{f.streak} Days</strong>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Accountability Circles */}
        <Card>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: TEXT, marginBottom: 14 }}>👥 Public Accountability Circles</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {groups.map(g => (
              <div key={g.id} style={{ border: `1px solid ${BORDER}`, padding: 16, borderRadius: 14, background: SURFACE2, display: "flex", flexDirection: "column", gap: 8 }}>
                <h4 style={{ fontSize: 14, fontWeight: 800, color: TEXT }}>{g.name}</h4>
                <div style={{ fontSize: 12, color: MUTED }}>
                  👥 {g.members} members · ⚡ {g.activeStreak} days streak
                </div>
                <Button onClick={() => handleJoinGroup(g.name)} variant="outline" style={{ marginTop: 6, padding: "6px 12px" }}>Join Circle</Button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right Column: Invite Panel & Suggested Peers */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>✉️ Invite Co-pilot</h3>
          <p style={{ fontSize: 12, color: MUTED, marginBottom: 16, lineHeight: 1.5 }}>
            Invite friends to join your accountability group and keep daily consistency scorecards visible.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input
              type="email"
              placeholder="friend@email.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                border: `1px solid ${BORDER}`,
                background: SURFACE2,
                color: TEXT,
                fontSize: 13,
                outline: "none"
              }}
            />
            <Button onClick={handleSendInvite}>Send Invite Link</Button>
          </div>
        </Card>

        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>🎯 Suggested Co-Pilots</h3>
          <p style={{ fontSize: 12, color: MUTED, marginBottom: 16, lineHeight: 1.5 }}>
            Accountability partners matched using your location codes, language, focus goals, and activity score compatibility:
          </p>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {suggestedPeers.map(p => (
              <div 
                key={p.name}
                style={{ 
                  padding: 14, 
                  background: SURFACE2, 
                  borderRadius: 12, 
                  border: `1px solid ${BORDER}33`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12
                }}
              >
                <div>
                  <strong style={{ fontSize: 13, color: TEXT, display: "block" }}>
                    {p.name} ({p.stateCode || p.countryCode})
                  </strong>
                  <span style={{ fontSize: 10, color: MUTED }}>
                    🎯 {p.goal} · Language: {p.languageCode.toUpperCase()}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: G }}>
                    ⚡ {p.score}% Match
                  </span>
                  <button 
                    onClick={() => handleConnectPeer(p.name)}
                    style={{ 
                      padding: "4px 8px", 
                      borderRadius: 6, 
                      border: "none", 
                      background: `${G}15`, 
                      color: G, 
                      fontSize: 9, 
                      fontWeight: 700, 
                      cursor: "pointer" 
                    }}
                  >
                    Connect
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
