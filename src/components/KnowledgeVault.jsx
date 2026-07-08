/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { userService } from "../services/userService";

export default function KnowledgeVault({
  user
}) {
  const { SURFACE, SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();
  const userId = user?.id || "guest";

  // --- States ---
  const [entries, setEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEntry, setNewEntry] = useState({ title: "", type: "Idea", content: "", authorOrBook: "" });

  const CATEGORIES = ["All", "Journal", "Idea", "Lesson", "Book", "Quote"];

  // --- Default Entries ---
  const DEFAULT_ENTRIES = [
    {
      id: "e1",
      title: "Systems vs Goals",
      type: "Quote",
      content: "You do not rise to the level of your goals. You fall to the level of your systems.",
      authorOrBook: "James Clear (Atomic Habits)"
    },
    {
      id: "e2",
      title: "Reactive Wind-down",
      type: "Lesson",
      content: "Avoid checking email or Slack in the first 60 minutes of waking up. It forces you into a reactive mindset rather than a proactive planning mindset.",
      authorOrBook: ""
    },
    {
      id: "e3",
      title: "Productive Flow Idea",
      type: "Idea",
      content: "Stack the focus timer mode immediately after opening the laptop. Set the timer to 25 minutes to break initial work resistance.",
      authorOrBook: ""
    }
  ];

  // --- Load/Save Data ---
  useEffect(() => {
    if (user) {
      userService.getVaultEntries(user.id)
        .then(data => {
          if (data.length > 0) {
            setEntries(data);
          } else {
            setEntries(DEFAULT_ENTRIES);
          }
          localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(data.length > 0 ? data : DEFAULT_ENTRIES));
        })
        .catch(err => {
          console.error("Error loading vault entries:", err);
          const saved = localStorage.getItem(`vault_entries_${userId}`);
          setEntries(saved ? JSON.parse(saved) : DEFAULT_ENTRIES);
        });
    } else {
      const saved = localStorage.getItem(`vault_entries_${userId}`);
      if (saved) {
        setEntries(JSON.parse(saved));
      } else {
        setEntries(DEFAULT_ENTRIES);
        localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(DEFAULT_ENTRIES));
      }
    }
  }, [userId, user]);

  const handleAddEntry = () => {
    if (!newEntry.title.trim() || !newEntry.content.trim()) return;
    const entry = {
      title: newEntry.title.trim(),
      type: newEntry.type,
      content: newEntry.content.trim(),
      authorOrBook: newEntry.authorOrBook.trim()
    };

    if (user) {
      userService.createVaultEntry(user.id, entry)
        .then(created => {
          const next = [created, ...entries];
          setEntries(next);
          localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error saving vault entry:", err);
          const offlineEntry = { id: Date.now().toString(), ...entry };
          const next = [offlineEntry, ...entries];
          setEntries(next);
          localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(next));
        });
    } else {
      const offlineEntry = { id: Date.now().toString(), ...entry };
      const next = [offlineEntry, ...entries];
      setEntries(next);
      localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(next));
    }

    setNewEntry({ title: "", type: "Idea", content: "", authorOrBook: "" });
    setShowAddModal(false);
  };

  const handleDeleteEntry = (id) => {
    const next = entries.filter(e => e.id !== id);
    setEntries(next);

    if (user) {
      userService.deleteVaultEntry(user.id, id)
        .then(() => {
          localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(next));
        })
        .catch(err => {
          console.error("Error deleting vault entry:", err);
          localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(next));
        });
    } else {
      localStorage.setItem(`vault_entries_${userId}`, JSON.stringify(next));
    }
  };

  // --- Filter and Search ---
  const filteredEntries = entries.filter(entry => {
    const matchesCategory = selectedCategory === "All" || entry.type === selectedCategory;
    const matchesSearch =
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.authorOrBook && entry.authorOrBook.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getTypeStyle = (type) => {
    if (type === "Journal") return { badgeBg: "#00ccff22", badgeColor: "#00ccff", border: "#00ccff" };
    if (type === "Idea") return { badgeBg: `${G}22`, badgeColor: G, border: G };
    if (type === "Lesson") return { badgeBg: "#ffd16622", badgeColor: "#ffd166", border: "#ffd166" };
    if (type === "Book") return { badgeBg: "#a78bfa22", badgeColor: "#a78bfa", border: "#a78bfa" };
    // Quote
    return { badgeBg: "#ff6b9d22", badgeColor: "#ff6b9d", border: "#ff6b9d" };
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* Search and Category Filtering Header */}
      <div style={{
        background: SURFACE,
        border: `1px solid ${BORDER}`,
        borderRadius: 20,
        padding: 24,
        display: "flex",
        flexDirection: "column",
        gap: 16
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 style={{ color: TEXT, fontSize: 16 }}>🧠 Personal Knowledge Vault</h3>
            <p style={{ color: MUTED, fontSize: 12, marginTop: 4 }}>Your second brain. Capture reflections, ideas, books read, and critical life lessons.</p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 13 }}
          >
            + Add Vault Entry
          </button>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {/* Search Bar */}
          <input
            type="text"
            placeholder="Search entries, lessons, quotes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: "10px 14px", borderRadius: 8, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
          />

          {/* Category Filter Badges */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  border: `1px solid ${selectedCategory === cat ? G : BORDER}`,
                  background: selectedCategory === cat ? `${G}15` : "transparent",
                  color: selectedCategory === cat ? G : MUTED,
                  transition: "all 0.15s"
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Knowledge Entries */}
      {filteredEntries.length === 0 ? (
        <div style={{ textTransform: "center", padding: "60px 0", background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, color: MUTED }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🧠</div>
          <p style={{ fontSize: 14 }}>No notes or vault items match your query.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
          {filteredEntries.map(entry => {
            const styles = getTypeStyle(entry.type);
            return (
              <div
                key={entry.id}
                style={{
                  background: SURFACE,
                  border: `1px solid ${BORDER}`,
                  borderTop: `4px solid ${styles.border}`,
                  borderRadius: 16,
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  minHeight: "180px",
                  gap: 14,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)"
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: styles.badgeColor, background: styles.badgeBg, padding: "2px 8px", borderRadius: 6, textTransform: "uppercase" }}>
                      {entry.type}
                    </span>
                    
                    <button
                      onClick={() => handleDeleteEntry(entry.id)}
                      style={{ background: "none", border: "none", color: "#ef444477", cursor: "pointer", fontSize: 12 }}
                    >
                      ✕
                    </button>
                  </div>

                  <h4 style={{ color: TEXT, fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{entry.title}</h4>
                  <p style={{ color: MUTED, fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                    {entry.type === "Quote" ? `“${entry.content}”` : entry.content}
                  </p>
                </div>

                {entry.authorOrBook && (
                  <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 8, fontSize: 11, color: MUTED, fontStyle: "italic", textAlign: "right" }}>
                    — {entry.authorOrBook}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* --- Add Vault Entry Modal --- */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setShowAddModal(false)}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20, padding: 32, width: 440, maxWidth: "90vw" }} onClick={e => e.stopPropagation()}>
            <h2 style={{ color: TEXT, marginBottom: 8, fontSize: 20 }}>🧠 Add Vault Entry</h2>
            <p style={{ color: MUTED, fontSize: 13, marginBottom: 20 }}>Record an insight to persist in your second brain.</p>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 6 }}>1. Entry Type</label>
                <select
                  value={newEntry.type}
                  onChange={e => setNewEntry({ ...newEntry, type: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                >
                  {CATEGORIES.filter(c => c !== "All").map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 6 }}>2. Title</label>
                <input
                  type="text"
                  placeholder="e.g. Sleep Hygeine, James Clear Quote"
                  value={newEntry.title}
                  onChange={e => setNewEntry({ ...newEntry, title: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 6 }}>3. Content</label>
                <textarea
                  placeholder="Write details, takeaways, or the quote text here..."
                  value={newEntry.content}
                  onChange={e => setNewEntry({ ...newEntry, content: e.target.value })}
                  style={{ width: "100%", height: "100px", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13, resize: "none", fontFamily: "inherit" }}
                />
              </div>

              {(newEntry.type === "Quote" || newEntry.type === "Book") && (
                <div>
                  <label style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Author / Source Book</label>
                  <input
                    type="text"
                    placeholder="e.g. Marcus Aurelius"
                    value={newEntry.authorOrBook}
                    onChange={e => setNewEntry({ ...newEntry, authorOrBook: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${BORDER}`, background: SURFACE2, color: TEXT, fontSize: 13 }}
                  />
                </div>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{ flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${BORDER}`, background: "transparent", color: MUTED, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEntry}
                  style={{ flex: 2, padding: "12px", borderRadius: 10, border: "none", background: G, color: "#000", fontWeight: 700, cursor: "pointer" }}
                >
                  Save Entry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
