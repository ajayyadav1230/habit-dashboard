/* eslint-disable react-hooks/purity */
/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useRef } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import { aiService } from "../../../../services/aiService";
import Button from "../../../../components/common/Button";
import Card from "../../../../components/common/Card";

export default function FitnessCoach() {
  const { SURFACE2, BORDER, TEXT, MUTED, G } = useTheme();

  const [messages, setMessages] = useState([
    { sender: "coach", text: "Hello Ajay 💪! I am your AI Fitness & Nutrition Coach. I have scanned your active workout sets, calorie logs, and recovery readiness. Ask me anything!", at: Date.now() }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const userMsg = { sender: "user", text: inputText.trim(), at: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    // 1. Gather fitness context from localStorage
    let workoutSummary = "No recent workouts logged.";
    let nutritionSummary = "No meals logged today.";
    let recoverySummary = "No recovery logged today.";

    try {
      const savedWorkouts = localStorage.getItem("workouts_guest");
      if (savedWorkouts) {
        const parsed = JSON.parse(savedWorkouts).slice(0, 3);
        if (parsed.length > 0) {
          workoutSummary = parsed.map(w => {
            const exs = w.exercises?.map(ex => `${ex.name} (${ex.sets?.length} sets)`).join(", ");
            return `${w.name} on ${w.date}: ${exs || "No exercises"}`;
          }).join("\n");
        }
      }

      const savedMeals = localStorage.getItem("meals_guest");
      if (savedMeals) {
        const parsed = JSON.parse(savedMeals);
        if (parsed.length > 0) {
          const totalCals = parsed.reduce((acc, m) => acc + m.calories, 0);
          const totalProt = parsed.reduce((acc, m) => acc + m.protein, 0);
          nutritionSummary = `Consumed today: ${totalCals} kcal, ${totalProt}g protein. Meals: ${parsed.map(m => m.name).join(", ")}`;
        }
      }

      const savedRecovery = localStorage.getItem("recovery_logged_today");
      if (savedRecovery) {
        const parsed = JSON.parse(savedRecovery);
        recoverySummary = `Today's recovery readiness score: ${parsed.score}%`;
      }
    } catch {
      // ignore
    }

    const fitnessContext = `
[Workout History]:
${workoutSummary}

[Nutrition Logs]:
${nutritionSummary}

[Recovery Profile]:
${recoverySummary}
    `;

    try {
      const response = await aiService.askCoach(fitnessContext, userMsg.text);
      setMessages(prev => [...prev, { sender: "coach", text: response, at: Date.now() }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { sender: "coach", text: "Sorry, I encountered a communication error with the coach service. Please try again.", at: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <Card style={{ display: "flex", flexDirection: "column", height: "500px", padding: 0 }}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${BORDER}33`, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 24 }}>🤖</span>
        <div>
          <strong style={{ fontSize: 14, color: TEXT, display: "block" }}>AI Fitness Command Coach</strong>
          <span style={{ fontSize: 11, color: G }}>Online · Tailored Fitness Recommendations</span>
        </div>
      </div>

      {/* Chat Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
        {messages.map((m, idx) => {
          const isCoach = m.sender === "coach";
          return (
            <div key={idx} style={{
              alignSelf: isCoach ? "flex-start" : "flex-end",
              maxWidth: "75%",
              background: isCoach ? SURFACE2 : G,
              color: isCoach ? TEXT : "#000",
              borderRadius: isCoach ? "16px 16px 16px 4px" : "16px 16px 4px 16px",
              padding: "12px 16px",
              fontSize: 13,
              lineHeight: 1.5,
              border: isCoach ? `1px solid ${BORDER}33` : "none"
            }}>
              {m.text}
            </div>
          );
        })}
        {isTyping && (
          <div style={{
            alignSelf: "flex-start",
            background: SURFACE2,
            border: `1px solid ${BORDER}33`,
            borderRadius: "16px 16px 16px 4px",
            padding: "12px 16px",
            fontSize: 13,
            color: MUTED
          }}>
            Coach is analyzing logs...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div style={{ padding: "14px 20px", borderTop: `1px solid ${BORDER}33`, display: "flex", gap: 10 }}>
        <input
          placeholder="Ask coach: e.g. Why am I not gaining muscle? Should I work out today?"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
          style={{
            flex: 1,
            padding: "10px 14px",
            borderRadius: 10,
            border: `1px solid ${BORDER}`,
            background: SURFACE2,
            color: TEXT,
            outline: "none",
            fontSize: 13
          }}
        />
        <Button onClick={handleSendMessage}>Send</Button>
      </div>
    </Card>
  );
}
