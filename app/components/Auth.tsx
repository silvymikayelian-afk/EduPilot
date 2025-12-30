"use client";
import { useState } from "react";
import { supabaseClient } from "../../supabaseClient";

interface AuthProps {
  onAuthSuccess: () => void;
}

const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("Student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const ADMIN_EMAIL = "silvymikayelian@gmail.com";
  const ADMIN_PASSWORD = "HasmoSilvo@8";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (isLogin) {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        const adminUser = {
          id: "admin-001",
          email: ADMIN_EMAIL,
          name: "Admin",
          role: "Admin"
        };
        localStorage.setItem("user", JSON.stringify(adminUser));
        onAuthSuccess();
        setLoading(false);
        return;
      }

      const { data, error } = await supabaseClient
        .from("users")
        .select("*")
        .eq("email", email)
        .eq("password", password)
        .single();

      if (error || !data) {
        setError("Invalid email or password");
        setLoading(false);
        return;
      }

      if (data.role === "Admin" && email !== ADMIN_EMAIL) {
        setError("Unauthorized admin access");
        setLoading(false);
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      onAuthSuccess();
    } else {
      if (role === "Admin") {
        setError("Admin accounts cannot be created. Please contact the administrator.");
        setLoading(false);
        return;
      }

      const { data: existingUser } = await supabaseClient
        .from("users")
        .select("*")
        .eq("email", email)
        .single();

      if (existingUser) {
        setError("Email already exists");
        setLoading(false);
        return;
      }

      const { data: userData, error } = await supabaseClient
        .from("users")
        .insert([{ 
          email, 
          password, 
          role, 
          name
        }])
        .select()
        .single();

      if (error) {
        setError("Error creating account: " + error.message);
        setLoading(false);
        return;
      }

      if (userData) {
        // Create profile for the new user
        const { error: profileError } = await supabaseClient
          .from("profiles")
          .insert([{
            user_id: userData.id,
            bio: "",
            avatar_url: "https://via.placeholder.com/100",
            grade_level: role === "Student" ? "" : null,
            subject: role === "Teacher" ? "" : null
          }]);

        if (profileError) {
          console.error("Error creating profile:", profileError);
        }

        localStorage.setItem("user", JSON.stringify(userData));
        onAuthSuccess();
      }
    }

    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: 20,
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
        fontSize: 120,
        lineHeight: 1.5,
        pointerEvents: "none",
        userSelect: "none"
      }}>
        📚 📖 ✏️ 🎓 📝 🎯 🏆 ⭐ 💡 🔬 🎨 📊 🌟 📐 ✨
      </div>

      <div style={{
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        padding: 40,
        borderRadius: 24,
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        width: "100%",
        maxWidth: 400,
        position: "relative",
        zIndex: 1
      }}>
        <div style={{
          textAlign: "center",
          marginBottom: 30
        }}>
          <div style={{
            width: 80,
            height: 80,
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            borderRadius: 20,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 48,
            marginBottom: 16,
            boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)"
          }}>
            🎓
          </div>
          <h1 style={{
            margin: "0 0 8px 0",
            fontSize: 28,
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: 800
          }}>
            {isLogin ? "👋 Welcome Back!" : "🚀 Create Account"}
          </h1>
          <p style={{
            margin: 0,
            fontSize: 14,
            color: "#666",
            fontWeight: 500
          }}>
            {isLogin ? "Login to access EduPilot ✨" : "Sign up for EduPilot 📚"}
          </p>
        </div>

        {error && (
          <div style={{
            padding: 12,
            backgroundColor: "#fee2e2",
            border: "1px solid #ef4444",
            borderRadius: 8,
            color: "#991b1b",
            fontSize: 14,
            marginBottom: 20
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div style={{ marginBottom: 16 }}>
              <label style={{
                display: "block",
                marginBottom: 8,
                fontSize: 14,
                fontWeight: 500,
                color: "#374151"
              }}>
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                  outline: "none",
                  boxSizing: "border-box"
                }}
                placeholder="Enter your name"
              />
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{
              display: "block",
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 500,
              color: "#374151"
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                fontSize: 14,
                outline: "none",
                boxSizing: "border-box"
              }}
              placeholder="you@example.com"
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{
              display: "block",
              marginBottom: 8,
              fontSize: 14,
              fontWeight: 500,
              color: "#374151"
            }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                fontSize: 14,
                outline: "none",
                boxSizing: "border-box"
              }}
              placeholder="Enter your password"
            />
          </div>

          {!isLogin && (
            <div style={{ marginBottom: 16 }}>
              <label style={{
                display: "block",
                marginBottom: 8,
                fontSize: 14,
                fontWeight: 500,
                color: "#374151"
              }}>
                Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                  outline: "none",
                  boxSizing: "border-box"
                }}
              >
                <option value="Student">Student</option>
                <option value="Teacher">Teacher</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#9ca3af" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: 12,
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: 8,
              boxShadow: loading ? "none" : "0 4px 15px rgba(102, 126, 234, 0.4)",
              transition: "transform 0.2s"
            }}
            onMouseOver={(e) => !loading && (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseOut={(e) => !loading && (e.currentTarget.style.transform = "translateY(0)")}
          >
            {loading ? "⏳ Please wait..." : (isLogin ? "🚀 Login" : "✨ Sign Up")}
          </button>
        </form>

        <div style={{
          textAlign: "center",
          marginTop: 24,
          fontSize: 14,
          color: "#6b7280"
        }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            style={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              border: "none",
              fontWeight: 700,
              cursor: "pointer",
              fontSize: 14,
              textDecoration: "underline"
            }}
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
