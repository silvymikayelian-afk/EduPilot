"use client";
import { useState, useEffect } from "react";
import Auth from "./components/Auth";
import EduPilot from "./components/EduPilot";
import ProfilePage from "./components/ProfilePage";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleAuthSuccess = () => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.1,
        fontSize: 100,
        lineHeight: 1.5,
        pointerEvents: "none",
        userSelect: "none"
      }}>
        📚 📖 ✏️ 🎓 📝 🎯 🏆 ⭐ 💡 🔬 🎨 📊 🌟 📐 ✨
      </div>
      
      <header style={{
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        padding: "20px 0",
        marginBottom: 30,
        position: "relative",
        zIndex: 10
      }}>
        <div style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            <div style={{
              width: 60,
              height: 60,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)"
            }}>
              🎓
            </div>
            <div>
              <h1 style={{
                margin: 0,
                fontSize: 32,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 800
              }}>EduPilot</h1>
              <p style={{
                margin: 0,
                fontSize: 14,
                color: "#666",
                fontWeight: 500
              }}>✨ Education Management System</p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ 
              textAlign: "right",
              padding: "8px 16px",
              backgroundColor: "#f3f4f6",
              borderRadius: 12
            }}>
              <p style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 600,
                color: "#1a1a1a"
              }}>👤 {user?.name || user?.email}</p>
              <p style={{
                margin: 0,
                fontSize: 12,
                color: "#666"
              }}>{user?.role === "Student" ? "🎒 Student" : user?.role === "Teacher" ? "👨‍🏫 Teacher" : "👑 Admin"}</p>
            </div>
            <button
              onClick={() => setShowProfile(!showProfile)}
              style={{
                padding: "10px 20px",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                border: "none",
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 15px rgba(102, 126, 234, 0.3)",
                transition: "transform 0.2s"
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              {showProfile ? "📊 Dashboard" : "👤 My Profile"}
            </button>
            <button
              onClick={handleLogout}
              style={{
                padding: "10px 20px",
                backgroundColor: "#ef4444",
                color: "white",
                border: "none",
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 15px rgba(239, 68, 68, 0.3)",
                transition: "transform 0.2s"
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
              onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </header>
      
      <main style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "0 20px 40px",
        position: "relative",
        zIndex: 1
      }}>
        {showProfile ? (
          <ProfilePage user={user} onBack={() => setShowProfile(false)} />
        ) : (
          <EduPilot />
        )}
      </main>
      
      <footer style={{
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        borderTop: "1px solid rgba(229, 231, 235, 0.5)",
        padding: "20px 0",
        marginTop: 50,
        textAlign: "center",
        color: "#666",
        fontSize: 14,
        position: "relative",
        zIndex: 10
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 20px" }}>
          📚 © 2025 EduPilot. All rights reserved. 🎓
        </div>
      </footer>
    </div>
  );
}
