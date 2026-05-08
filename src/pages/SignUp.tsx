import React, { useState } from "react";

interface SignUpProps {
  onSignUp: (name: string, email: string, password: string) => Promise<void>;
  onGoSignIn: () => void;
}

export default function SignUp({ onSignUp, onGoSignIn }: SignUpProps) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !username) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await onSignUp(name, email, password);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign-up failed.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-card page-enter">
        {/* Logo */}
        <div className="auth-logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path
              d="M16 4C16 4 8 8 8 16C8 20.4 10.6 24 16 28C21.4 24 24 20.4 24 16C24 8 16 4 16 4Z"
              fill="#000"
              fillOpacity="0.8"
            />
            <circle cx="13" cy="15" r="1.8" fill="#000" />
            <circle cx="19" cy="15" r="1.8" fill="#000" />
            <path
              d="M13 20C13 20 14 21.5 16 21.5C18 21.5 19 20 19 20"
              stroke="#000"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h1 className="auth-title">Join PixelForge 👻</h1>
        <p className="auth-subtitle">Create your account & start snapping</p>

        {/* Step indicator */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "0.4rem",
            marginBottom: "1.5rem",
          }}
        >
          {[1, 2].map((s) => (
            <div
              key={s}
              style={{
                width: s === step ? "24px" : "8px",
                height: "8px",
                borderRadius: "4px",
                background: s <= step ? "#FFFC00" : "#2a2a2a",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>

        {error && (
          <div
            style={{
              background: "rgba(255,60,60,0.1)",
              border: "1px solid rgba(255,60,60,0.3)",
              borderRadius: "10px",
              padding: "0.65rem 1rem",
              marginBottom: "1rem",
              fontSize: "0.82rem",
              color: "#ff6b6b",
            }}
          >
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleNext}>
            <div className="input-group">
              <label className="input-label">Full Name</label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "0.9rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#555",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
                <input
                  className="input-field"
                  style={{ paddingLeft: "2.4rem" }}
                  type="text"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Username</label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "0.9rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#555",
                    fontSize: "0.95rem",
                    fontWeight: 700,
                  }}
                >
                  @
                </span>
                <input
                  className="input-field"
                  style={{ paddingLeft: "2rem" }}
                  type="text"
                  placeholder="your_username"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))
                  }
                />
              </div>
              {username && (
                <span
                  style={{
                    fontSize: "0.72rem",
                    color: "#FFFC00",
                    marginTop: "0.25rem",
                    display: "block",
                  }}
                >
                  ✓ @{username} looks good!
                </span>
              )}
            </div>

            <div
              style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}
            >
              {["😎", "🦄", "🔥", "👾", "🌈", "🎭"].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  style={{
                    background: "#1a1a1a",
                    border: "1.5px solid #2a2a2a",
                    borderRadius: "10px",
                    padding: "0.4rem",
                    fontSize: "1.1rem",
                    cursor: "pointer",
                    transition: "border-color 0.2s",
                    flex: 1,
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.borderColor = "#FFFC00")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.borderColor = "#2a2a2a")
                  }
                >
                  {emoji}
                </button>
              ))}
            </div>
            <p
              style={{
                fontSize: "0.7rem",
                color: "#555",
                marginBottom: "1rem",
                textAlign: "center",
              }}
            >
              Pick a vibe avatar (optional)
            </p>

            <button className="btn-primary" type="submit">
              Continue →
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "0.9rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#555",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                </span>
                <input
                  className="input-field"
                  style={{ paddingLeft: "2.4rem" }}
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: "0.9rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#555",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  className="input-field"
                  style={{ paddingLeft: "2.4rem", paddingRight: "2.8rem" }}
                  type={showPass ? "text" : "password"}
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: "absolute",
                    right: "0.9rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "#555",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {showPass ? (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
              {/* Strength bar */}
              {password && (
                <div style={{ marginTop: "0.5rem" }}>
                  <div style={{ display: "flex", gap: "3px" }}>
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: "3px",
                          borderRadius: "2px",
                          background:
                            i < Math.min(Math.floor(password.length / 3), 4)
                              ? "#FFFC00"
                              : "#2a2a2a",
                          transition: "background 0.3s",
                        }}
                      />
                    ))}
                  </div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      color: "#888",
                      marginTop: "0.2rem",
                      display: "block",
                    }}
                  >
                    {password.length < 6
                      ? "Too short"
                      : password.length < 9
                        ? "Fair"
                        : password.length < 12
                          ? "Good"
                          : "Strong 💪"}
                  </span>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: "0.6rem" }}>
              <button
                className="btn-secondary"
                type="button"
                style={{
                  flex: "0 0 auto",
                  width: "auto",
                  padding: "0.85rem 1rem",
                }}
                onClick={() => {
                  setStep(1);
                  setError("");
                }}
              >
                ← Back
              </button>
              <button
                className="btn-primary"
                type="submit"
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? "Creating..." : "🎉 Create Account"}
              </button>
            </div>
          </form>
        )}

        <div className="auth-divider">
          <span>already have an account?</span>
        </div>
        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "#666" }}>
          <span className="auth-link" onClick={onGoSignIn}>
            Sign In instead
          </span>
        </p>
      </div>
    </div>
  );
}
