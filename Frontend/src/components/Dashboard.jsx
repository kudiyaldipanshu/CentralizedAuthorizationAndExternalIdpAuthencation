import { useAuth } from "react-oidc-context";
import { useEffect, useState } from "react";

const API_BASE = "https://omw68t1tqi.execute-api.us-east-1.amazonaws.com/api";

const Dashboard = () => {
  const auth = useAuth();
  const [data, setData] = useState(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(null); // tracks which action is loading
  const [toast, setToast] = useState(null); // { message, type: "success"|"error" }

  useEffect(() => {
    if (!auth.isAuthenticated && !auth.isLoading) {
      auth.signinRedirect();
    }
  }, [auth]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // GET request — admin / user endpoints
  const callApi = async (endpoint) => {
    if (!auth.user?.access_token) return;
    setLoading(endpoint);
    setData(null);
    try {
      const res = await fetch(`${API_BASE}/${endpoint}`, {
        headers: { Authorization: `Bearer ${auth.user.access_token}` },
      });
      const result = await res.json();
      if (!res.ok) {
        setData(result);
        showToast(result.message || "Request failed", "error");
      } else {
        setData(result);
        showToast(result.message || "Success", "success");
      }
    } catch {
      showToast("Network error", "error");
    } finally {
      setLoading(null);
    }
  };

  // POST request — promote / demote
  const callUserAction = async (action) => {
    if (!auth.user?.access_token) return;
    if (!email.trim()) {
      showToast("Please enter an email address", "error");
      return;
    }
    setLoading(action);
    setData(null);
    try {
      const res = await fetch(`${API_BASE}/user/${action}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.user.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim() }),
      });
      const result = await res.json();
      if (!res.ok) {
        showToast(result.error || result || "Action failed", "error");
      } else {
        setData(result);
        showToast(result.message || "Done", "success");
        setEmail("");
      }
    } catch {
      showToast("Network error", "error");
    } finally {
      setLoading(null);
    }
  };

  if (auth.isLoading)
    return (
      <div style={styles.centered}>
        <div style={styles.spinner} />
      </div>
    );
  if (!auth.isAuthenticated)
    return (
      <div style={styles.centered}>
        <p style={{ color: "#94a3b8", fontFamily: "'DM Mono', monospace" }}>
          Redirecting...
        </p>
      </div>
    );

  const userEmail = auth.user?.profile?.email || "—";
  const userName = auth.user?.profile?.name || userEmail;

  return (
    <div style={styles.root}>
      {/* Background grid */}
      <div style={styles.grid} />

      {/* Toast */}
      {toast && (
        <div
          style={{
            ...styles.toast,
            ...(toast.type === "error"
              ? styles.toastError
              : styles.toastSuccess),
          }}
        >
          <span style={styles.toastDot} />
          {toast.message}
        </div>
      )}

      <div style={styles.wrapper}>
        {/* Header */}
        <header style={styles.header}>
          <div>
            <p style={styles.eyebrow}>Control Panel</p>
            <h1 style={styles.title}>Dashboard</h1>
          </div>
          <div style={styles.userChip}>
            <div style={styles.avatar}>{userName.charAt(0).toUpperCase()}</div>
            <div>
              <p style={styles.userName}>{userName}</p>
              <p style={styles.userEmail}>{userEmail}</p>
            </div>
            <button
              style={styles.logoutBtn}
              onClick={() => (window.location.href = "/logout")}
            >
              Sign out
            </button>
          </div>
        </header>

        <div style={styles.columns}>
          {/* Left — Resource Access */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <div
                style={{
                  ...styles.cardIcon,
                  background: "rgba(99,102,241,0.15)",
                  color: "#818cf8",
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
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <h2 style={styles.cardTitle}>Resource Access</h2>
            </div>
            <p style={styles.cardDesc}>
              Test your role-based API endpoints directly.
            </p>

            <div style={styles.btnGroup}>
              <button
                style={{ ...styles.resourceBtn, ...styles.adminBtn }}
                onClick={() => callApi("admin")}
                disabled={loading === "admin"}
              >
                {loading === "admin" ? (
                  <span style={styles.btnSpinner} />
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                )}
                Admin Resource
              </button>

              <button
                style={{ ...styles.resourceBtn, ...styles.userBtn }}
                onClick={() => callApi("user")}
                disabled={loading === "user"}
              >
                {loading === "user" ? (
                  <span style={styles.btnSpinner} />
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
                User Resource
              </button>
            </div>

            {/* Response display */}
            {data && (
              <div style={styles.response}>
                <p style={styles.responseLabel}>Response</p>
                <pre style={styles.responsePre}>
                  {JSON.stringify(data, null, 2)}
                </pre>
              </div>
            )}
          </section>

          {/* Right — User Management */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <div
                style={{
                  ...styles.cardIcon,
                  background: "rgba(20,184,166,0.15)",
                  color: "#2dd4bf",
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
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <h2 style={styles.cardTitle}>User Management</h2>
            </div>
            <p style={styles.cardDesc}>
              Promote a user to <span style={styles.badge("admin")}>Admin</span>{" "}
              or demote them back to{" "}
              <span style={styles.badge("user")}>User</span>. SuperAdmin only.
            </p>

            {/* Email input */}
            <div style={styles.inputWrapper}>
              <svg
                style={styles.inputIcon}
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <input
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && callUserAction("promote")
                }
                style={styles.input}
              />
              {email && (
                <button style={styles.clearBtn} onClick={() => setEmail("")}>
                  ×
                </button>
              )}
            </div>

            {/* Promote / Demote buttons */}
            <div style={styles.actionRow}>
              <button
                style={{ ...styles.actionBtn, ...styles.promoteBtn }}
                onClick={() => callUserAction("promote")}
                disabled={loading === "promote" || !email.trim()}
              >
                {loading === "promote" ? (
                  <span style={styles.btnSpinner} />
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                )}
                Promote to Admin
              </button>

              <button
                style={{ ...styles.actionBtn, ...styles.demoteBtn }}
                onClick={() => callUserAction("demote")}
                disabled={loading === "demote" || !email.trim()}
              >
                {loading === "demote" ? (
                  <span style={styles.btnSpinner} />
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                )}
                Demote to User
              </button>
            </div>

            <p style={styles.hint}>
              Promote moves user from <code style={styles.code}>User</code> →{" "}
              <code style={styles.code}>Admin</code> group. Demote reverses
              this.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0a0f1e",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
  grid: {
    position: "fixed",
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
    `,
    backgroundSize: "40px 40px",
    pointerEvents: "none",
  },
  centered: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    background: "#0a0f1e",
  },
  spinner: {
    width: 32,
    height: 32,
    border: "2px solid rgba(99,102,241,0.2)",
    borderTopColor: "#6366f1",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  toast: {
    position: "fixed",
    top: 24,
    right: 24,
    zIndex: 999,
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 20px",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 500,
    backdropFilter: "blur(12px)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
    animation: "slideIn 0.25s ease",
  },
  toastSuccess: {
    background: "rgba(20,184,166,0.15)",
    border: "1px solid rgba(20,184,166,0.3)",
    color: "#5eead4",
  },
  toastError: {
    background: "rgba(239,68,68,0.15)",
    border: "1px solid rgba(239,68,68,0.3)",
    color: "#fca5a5",
  },
  toastDot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: "currentColor",
    flexShrink: 0,
  },
  wrapper: {
    position: "relative",
    maxWidth: 1100,
    margin: "0 auto",
    padding: "40px 24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 40,
    flexWrap: "wrap",
    gap: 16,
  },
  eyebrow: {
    margin: 0,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.15em",
    textTransform: "uppercase",
    color: "#6366f1",
    marginBottom: 6,
    fontFamily: "'DM Mono', monospace",
  },
  title: {
    margin: 0,
    fontSize: 32,
    fontWeight: 700,
    color: "#f1f5f9",
    letterSpacing: "-0.02em",
  },
  userChip: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14,
    padding: "10px 16px",
    backdropFilter: "blur(8px)",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 15,
    fontWeight: 700,
    color: "#fff",
    flexShrink: 0,
  },
  userName: {
    margin: 0,
    fontSize: 13,
    fontWeight: 600,
    color: "#e2e8f0",
    lineHeight: 1.3,
  },
  userEmail: {
    margin: 0,
    fontSize: 11,
    color: "#64748b",
    lineHeight: 1.3,
  },
  logoutBtn: {
    marginLeft: 8,
    padding: "6px 14px",
    background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: 8,
    color: "#f87171",
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.15s",
  },
  columns: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: 20,
  },
  card: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 20,
    padding: 28,
    backdropFilter: "blur(12px)",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardTitle: {
    margin: 0,
    fontSize: 17,
    fontWeight: 650,
    color: "#e2e8f0",
    letterSpacing: "-0.01em",
  },
  cardDesc: {
    margin: "0 0 22px",
    fontSize: 13.5,
    color: "#64748b",
    lineHeight: 1.6,
  },
  badge: (type) => ({
    display: "inline-block",
    padding: "1px 7px",
    borderRadius: 5,
    fontSize: 12,
    fontWeight: 600,
    fontFamily: "'DM Mono', monospace",
    background:
      type === "admin" ? "rgba(99,102,241,0.15)" : "rgba(20,184,166,0.12)",
    color: type === "admin" ? "#818cf8" : "#2dd4bf",
    border: `1px solid ${type === "admin" ? "rgba(99,102,241,0.25)" : "rgba(20,184,166,0.2)"}`,
  }),
  btnGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  resourceBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "12px 20px",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid transparent",
    transition: "all 0.15s",
  },
  adminBtn: {
    background: "rgba(99,102,241,0.12)",
    border: "1px solid rgba(99,102,241,0.25)",
    color: "#818cf8",
  },
  userBtn: {
    background: "rgba(20,184,166,0.1)",
    border: "1px solid rgba(20,184,166,0.2)",
    color: "#2dd4bf",
  },
  response: {
    marginTop: 20,
    background: "rgba(0,0,0,0.3)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 12,
    padding: 16,
  },
  responseLabel: {
    margin: "0 0 8px",
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#475569",
    fontFamily: "'DM Mono', monospace",
  },
  responsePre: {
    margin: 0,
    fontSize: 12.5,
    color: "#94a3b8",
    fontFamily: "'DM Mono', monospace",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  inputWrapper: {
    position: "relative",
    marginBottom: 14,
  },
  inputIcon: {
    position: "absolute",
    left: 14,
    top: "50%",
    transform: "translateY(-50%)",
    color: "#475569",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    padding: "13px 40px 13px 42px",
    background: "rgba(0,0,0,0.3)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12,
    color: "#e2e8f0",
    fontSize: 14,
    fontFamily: "'DM Mono', monospace",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.15s",
  },
  clearBtn: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    color: "#475569",
    fontSize: 18,
    cursor: "pointer",
    padding: "0 4px",
    lineHeight: 1,
  },
  actionRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
    marginBottom: 16,
  },
  actionBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    padding: "12px 16px",
    borderRadius: 12,
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    border: "1px solid transparent",
    transition: "all 0.15s",
  },
  promoteBtn: {
    background: "rgba(34,197,94,0.1)",
    border: "1px solid rgba(34,197,94,0.25)",
    color: "#4ade80",
  },
  demoteBtn: {
    background: "rgba(239,68,68,0.1)",
    border: "1px solid rgba(239,68,68,0.25)",
    color: "#f87171",
  },
  hint: {
    margin: 0,
    fontSize: 12,
    color: "#475569",
    lineHeight: 1.6,
  },
  code: {
    fontFamily: "'DM Mono', monospace",
    fontSize: 11,
    background: "rgba(255,255,255,0.06)",
    padding: "1px 5px",
    borderRadius: 4,
    color: "#94a3b8",
  },
  btnSpinner: {
    display: "inline-block",
    width: 13,
    height: 13,
    border: "2px solid rgba(255,255,255,0.15)",
    borderTopColor: "currentColor",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
  },
};

export default Dashboard;
