import { useState, useRef, useEffect } from "react";
import axios from "axios";

// ── Icons ─────────────────────────────────────────────────────────────────────
const SparklesIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 3l1.5 3.5L17 8l-3.5 1.5L12 13l-1.5-3.5L7 8l3.5-1.5z"/>
        <path d="M5 17l.75 1.75L7.5 19l-1.75.75L5 21l-.75-1.75L2.5 19l1.75-.75z"/>
    </svg>
);
const SendIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
);
const CloseIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
);
const AnalyzeIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
);
const ScoreIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
);
const BriefcaseIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    </svg>
);

// ── Score Ring ─────────────────────────────────────────────────────────────────
const ScoreRing = ({ score, size = 60, label }) => {
    const r   = (size - 8) / 2;
    const circ = 2 * Math.PI * r;
    const pct  = (score / 100) * circ;
    const color = score >= 75 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444";

    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
                <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#E5E7EB" strokeWidth="6"/>
                <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="6"
                    strokeDasharray={`${pct} ${circ}`} strokeLinecap="round"
                    style={{ transition: "stroke-dasharray 1s ease" }}
                />
            </svg>
            <div style={{ marginTop: -size * 0.72, fontSize: 13, fontWeight: 700, color }}>
                {score}
            </div>
            {label && <p style={{ fontSize: 9, color: "#9CA3AF", marginTop: size * 0.6, textAlign: "center" }}>{label}</p>}
        </div>
    );
};

// ── Markdown renderer (lightweight) ──────────────────────────────────────────
const MD = ({ text }) => {
    const html = text
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/^### (.+)$/gm, '<p style="font-weight:700;color:#6366F1;font-size:12px;margin:10px 0 4px;text-transform:uppercase;letter-spacing:0.06em">$1</p>')
        .replace(/^## (.+)$/gm,  '<p style="font-weight:700;color:#374151;font-size:13px;margin:10px 0 4px">$1</p>')
        .replace(/^# (.+)$/gm,   '<p style="font-weight:800;color:#111827;font-size:14px;margin:10px 0 4px">$1</p>')
        .replace(/^- (.+)$/gm,   '<p style="margin:2px 0;padding-left:10px">• $1</p>')
        .replace(/\n/g, "<br/>");
    return <div style={{ fontSize: 12, lineHeight: 1.6, color: "#374151" }} dangerouslySetInnerHTML={{ __html: html }} />;
};

// ── Quick action buttons ──────────────────────────────────────────────────────
const QuickBtn = ({ icon, label, onClick, disabled, color = "#6366F1" }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        style={{
            display: "flex", alignItems: "center", gap: 4,
            padding: "5px 10px", border: `1px solid ${color}22`,
            borderRadius: 20, background: `${color}10`, color,
            fontSize: 11, fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.5 : 1, fontFamily: "inherit",
            transition: "all 0.15s",
        }}
        onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = `${color}22`; }}
        onMouseLeave={e => { if (!disabled) e.currentTarget.style.background = `${color}10`; }}
    >
        {icon}{label}
    </button>
);

// ── Main AIAgent Component ────────────────────────────────────────────────────
const AIAgent = ({ resumeData }) => {
    const [open,        setOpen]        = useState(false);
    const [tab,         setTab]         = useState("chat");   // chat | analysis | score | tailor
    const [messages,    setMessages]    = useState([{
        role:    "assistant",
        content: "👋 Hi! I'm your AI resume coach. I can analyze your resume, suggest improvements, help tailor it for specific jobs, and answer any career questions. What would you like help with?",
    }]);
    const [input,       setInput]       = useState("");
    const [loading,     setLoading]     = useState(false);
    const [analysis,    setAnalysis]    = useState(null);
    const [score,       setScore]       = useState(null);
    const [jobDesc,     setJobDesc]     = useState("");
    const [tailorResult,setTailorResult]= useState(null);
    const [pulse,       setPulse]       = useState(false);

    const bottomRef  = useRef(null);
    const inputRef   = useRef(null);
    const token      = localStorage.getItem("token");

    const api = axios.create({
        baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
        headers: { Authorization: `Bearer ${token}` },
    });

    // Auto-scroll chat
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    // Pulse when new suggestion available
    useEffect(() => {
        if (!open) {
            setPulse(true);
            const t = setTimeout(() => setPulse(false), 3000);
            return () => clearTimeout(t);
        }
    }, [resumeData]);

    // ── Chat ────────────────────────────────────────────────────────────────
    const sendMessage = async () => {
        const msg = input.trim();
        if (!msg || loading) return;

        const newMessages = [...messages, { role: "user", content: msg }];
        setMessages(newMessages);
        setInput("");
        setLoading(true);

        try {
            const { data } = await api.post("/api/ai/chat", {
                message:    msg,
                history:    newMessages.slice(-10),
                resumeData: resumeData,
            });
            setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                role:    "assistant",
                content: "⚠️ " + (err.response?.data?.message || "Something went wrong. Please try again."),
            }]);
        } finally {
            setLoading(false);
        }
    };

    // ── Full Analysis ──────────────────────────────────────────────────────
    const runAnalysis = async () => {
        setLoading(true);
        setAnalysis(null);
        try {
            const { data } = await api.post("/api/ai/analyze", { resumeData });
            setAnalysis(data.analysis);
        } catch (err) {
            setAnalysis("⚠️ " + (err.response?.data?.message || "Analysis failed"));
        } finally {
            setLoading(false);
        }
    };

    // ── Score ──────────────────────────────────────────────────────────────
    const runScore = async () => {
        setLoading(true);
        setScore(null);
        try {
            const { data } = await api.post("/api/ai/score", { resumeData });
            setScore(data.score);
        } catch (err) {
            setScore({ error: err.response?.data?.message || "Score failed" });
        } finally {
            setLoading(false);
        }
    };

    // ── Tailor ─────────────────────────────────────────────────────────────
    const runTailor = async () => {
        if (!jobDesc.trim()) return;
        setLoading(true);
        setTailorResult(null);
        try {
            const { data } = await api.post("/api/ai/tailor", {
                resumeData,
                jobDescription: jobDesc,
            });
            setTailorResult(data.suggestions);
        } catch (err) {
            setTailorResult("⚠️ " + (err.response?.data?.message || "Tailor failed"));
        } finally {
            setLoading(false);
        }
    };

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setOpen(p => !p)}
                style={{
                    position: "fixed", bottom: 24, right: 24, zIndex: 1000,
                    width: 56, height: 56, borderRadius: "50%",
                    background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                    border: "none", cursor: "pointer", color: "#fff",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 4px 20px rgba(99,102,241,0.5)",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    transform: open ? "scale(0.9)" : "scale(1)",
                    animation: pulse && !open ? "agentPulse 1s ease-in-out 3" : "none",
                }}
            >
                {open ? <CloseIcon /> : <SparklesIcon />}
            </button>

            {/* Chat Window */}
            {open && (
                <div style={{
                    position: "fixed", bottom: 92, right: 24, zIndex: 999,
                    width: 380, height: 580, borderRadius: 20,
                    background: "#fff", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
                    border: "1px solid #E5E7EB", display: "flex", flexDirection: "column",
                    overflow: "hidden", fontFamily: "'Inter','Segoe UI',sans-serif",
                    animation: "slideUp 0.2s ease-out",
                }}>

                    {/* Header */}
                    <div style={{
                        background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                        padding: "14px 16px", flexShrink: 0,
                    }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{
                                width: 36, height: 36, borderRadius: "50%",
                                background: "rgba(255,255,255,0.2)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                <SparklesIcon />
                            </div>
                            <div>
                                <p style={{ margin: 0, fontWeight: 700, color: "#fff", fontSize: 14 }}>Resume AI Coach</p>
                                <p style={{ margin: 0, fontSize: 11, color: "rgba(255,255,255,0.7)" }}>
                                    Powered by Claude · Always learning your resume
                                </p>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
                            {[
                                { id: "chat",     label: "Chat" },
                                { id: "analysis", label: "Analysis" },
                                { id: "score",    label: "Score" },
                                { id: "tailor",   label: "Tailor" },
                            ].map(t => (
                                <button key={t.id} onClick={() => setTab(t.id)} style={{
                                    flex: 1, padding: "5px 0", borderRadius: 8, border: "none",
                                    background: tab === t.id ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.15)",
                                    color: tab === t.id ? "#6366F1" : "rgba(255,255,255,0.8)",
                                    fontSize: 11, fontWeight: tab === t.id ? 700 : 500,
                                    cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                                }}>{t.label}</button>
                            ))}
                        </div>
                    </div>

                    {/* ── Tab: Chat ── */}
                    {tab === "chat" && (
                        <>
                            {/* Quick Actions */}
                            <div style={{ padding: "8px 12px", borderBottom: "1px solid #F3F4F6", display: "flex", gap: 6, flexWrap: "wrap" }}>
                                {[
                                    { label: "Improve summary",   msg: "Help me improve my professional summary" },
                                    { label: "Better verbs",      msg: "Suggest stronger action verbs for my experience" },
                                    { label: "ATS tips",          msg: "How can I make my resume more ATS-friendly?" },
                                    { label: "Fix weaknesses",    msg: "What are the biggest weaknesses in my resume?" },
                                ].map(q => (
                                    <button key={q.label} onClick={() => { setInput(q.msg); inputRef.current?.focus(); }} style={{
                                        padding: "3px 8px", border: "1px solid #E5E7EB", borderRadius: 12,
                                        background: "#F9FAFB", fontSize: 10, color: "#6B7280",
                                        cursor: "pointer", fontFamily: "inherit",
                                    }}>{q.label}</button>
                                ))}
                            </div>

                            {/* Messages */}
                            <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
                                {messages.map((m, i) => (
                                    <div key={i} style={{
                                        display: "flex",
                                        justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                                    }}>
                                        <div style={{
                                            maxWidth: "85%",
                                            padding: "9px 12px",
                                            borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                                            background: m.role === "user"
                                                ? "linear-gradient(135deg, #6366F1, #8B5CF6)"
                                                : "#F9FAFB",
                                            border: m.role === "user" ? "none" : "1px solid #E5E7EB",
                                        }}>
                                            {m.role === "user"
                                                ? <p style={{ margin: 0, fontSize: 12, color: "#fff", lineHeight: 1.5 }}>{m.content}</p>
                                                : <MD text={m.content} />
                                            }
                                        </div>
                                    </div>
                                ))}
                                {loading && (
                                    <div style={{ display: "flex", gap: 4, padding: "8px 12px" }}>
                                        {[0,1,2].map(i => (
                                            <div key={i} style={{
                                                width: 7, height: 7, borderRadius: "50%", background: "#6366F1",
                                                animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                                            }}/>
                                        ))}
                                    </div>
                                )}
                                <div ref={bottomRef} />
                            </div>

                            {/* Input */}
                            <div style={{ padding: "10px 12px", borderTop: "1px solid #F3F4F6", display: "flex", gap: 8, alignItems: "flex-end" }}>
                                <textarea
                                    ref={inputRef}
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
                                    placeholder="Ask anything about your resume…"
                                    rows={1}
                                    style={{
                                        flex: 1, border: "1px solid #E5E7EB", borderRadius: 12,
                                        padding: "8px 12px", fontSize: 12, fontFamily: "inherit",
                                        outline: "none", resize: "none", lineHeight: 1.5,
                                        maxHeight: 80, overflowY: "auto",
                                    }}
                                />
                                <button onClick={sendMessage} disabled={!input.trim() || loading} style={{
                                    width: 36, height: 36, borderRadius: "50%", border: "none",
                                    background: input.trim() && !loading ? "#6366F1" : "#E5E7EB",
                                    color: input.trim() && !loading ? "#fff" : "#9CA3AF",
                                    cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    flexShrink: 0, transition: "all 0.15s",
                                }}>
                                    <SendIcon />
                                </button>
                            </div>
                        </>
                    )}

                    {/* ── Tab: Analysis ── */}
                    {tab === "analysis" && (
                        <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                            {!analysis && !loading && (
                                <div style={{ textAlign: "center", paddingTop: 40 }}>
                                    <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: "#374151", margin: "0 0 4px" }}>Deep Resume Analysis</p>
                                    <p style={{ fontSize: 12, color: "#9CA3AF", margin: "0 0 20px" }}>
                                        Get ATS score, section-by-section feedback, and specific rewrite suggestions.
                                    </p>
                                    <QuickBtn icon={<AnalyzeIcon />} label="Run Full Analysis" onClick={runAnalysis} color="#6366F1" />
                                </div>
                            )}
                            {loading && (
                                <div style={{ textAlign: "center", paddingTop: 60 }}>
                                    <div style={{ fontSize: 32, animation: "spin 2s linear infinite", display: "inline-block" }}>⚙️</div>
                                    <p style={{ fontSize: 12, color: "#9CA3AF", marginTop: 12 }}>Analyzing your resume…</p>
                                </div>
                            )}
                            {analysis && !loading && (
                                <>
                                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                                        <QuickBtn icon={<AnalyzeIcon />} label="Re-analyze" onClick={runAnalysis} color="#6366F1" />
                                    </div>
                                    <MD text={analysis} />
                                </>
                            )}
                        </div>
                    )}

                    {/* ── Tab: Score ── */}
                    {tab === "score" && (
                        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
                            {!score && !loading && (
                                <div style={{ textAlign: "center", paddingTop: 40 }}>
                                    <div style={{ fontSize: 40, marginBottom: 12 }}>📊</div>
                                    <p style={{ fontSize: 13, fontWeight: 600, color: "#374151", margin: "0 0 4px" }}>Resume Score</p>
                                    <p style={{ fontSize: 12, color: "#9CA3AF", margin: "0 0 20px" }}>
                                        Get an instant score across all resume sections.
                                    </p>
                                    <QuickBtn icon={<ScoreIcon />} label="Get My Score" onClick={runScore} color="#10B981" />
                                </div>
                            )}
                            {loading && (
                                <div style={{ textAlign: "center", paddingTop: 60 }}>
                                    <div style={{ fontSize: 32, animation: "spin 2s linear infinite", display: "inline-block" }}>📊</div>
                                    <p style={{ fontSize: 12, color: "#9CA3AF", marginTop: 12 }}>Scoring your resume…</p>
                                </div>
                            )}
                            {score && !loading && !score.error && (
                                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                    {/* Overall score */}
                                    <div style={{ textAlign: "center", padding: "16px 0" }}>
                                        <ScoreRing score={score.overall} size={80} />
                                        <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 8 }}>Overall Score</p>
                                    </div>

                                    {/* Section scores */}
                                    {score.sections && (
                                        <div>
                                            <p style={{ fontSize: 11, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 10px" }}>By Section</p>
                                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                                                {Object.entries(score.sections).map(([key, val]) => (
                                                    <div key={key} style={{ textAlign: "center" }}>
                                                        <ScoreRing score={val} size={48} />
                                                        <p style={{ fontSize: 9, color: "#6B7280", marginTop: 4, textTransform: "capitalize" }}>{key}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* ATS Score */}
                                    {score.ats_score !== undefined && (
                                        <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: 10, padding: "10px 14px" }}>
                                            <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#166534" }}>
                                                ATS Compatibility: {score.ats_score}/100
                                            </p>
                                        </div>
                                    )}

                                    {/* Top issues */}
                                    {score.top_issues?.length > 0 && (
                                        <div>
                                            <p style={{ fontSize: 11, fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 6px" }}>🚨 Top Issues</p>
                                            {score.top_issues.map((issue, i) => (
                                                <p key={i} style={{ margin: "3px 0", fontSize: 12, color: "#374151" }}>• {issue}</p>
                                            ))}
                                        </div>
                                    )}

                                    {/* Quick wins */}
                                    {score.quick_wins?.length > 0 && (
                                        <div>
                                            <p style={{ fontSize: 11, fontWeight: 700, color: "#10B981", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 6px" }}>✅ Quick Wins</p>
                                            {score.quick_wins.map((win, i) => (
                                                <p key={i} style={{ margin: "3px 0", fontSize: 12, color: "#374151" }}>• {win}</p>
                                            ))}
                                        </div>
                                    )}

                                    <QuickBtn icon={<ScoreIcon />} label="Re-score" onClick={runScore} color="#10B981" />
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Tab: Tailor ── */}
                    {tab === "tailor" && (
                        <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                            <div>
                                <p style={{ fontSize: 12, fontWeight: 600, color: "#374151", margin: "0 0 6px" }}>Paste Job Description</p>
                                <p style={{ fontSize: 11, color: "#9CA3AF", margin: "0 0 8px" }}>
                                    I'll analyze the gap and tell you exactly what to change.
                                </p>
                                <textarea
                                    value={jobDesc}
                                    onChange={e => setJobDesc(e.target.value)}
                                    placeholder="Paste the full job description here…"
                                    rows={6}
                                    style={{
                                        width: "100%", border: "1px solid #E5E7EB", borderRadius: 10,
                                        padding: "10px 12px", fontSize: 12, fontFamily: "inherit",
                                        outline: "none", resize: "vertical", boxSizing: "border-box",
                                    }}
                                />
                                <button
                                    onClick={runTailor}
                                    disabled={!jobDesc.trim() || loading}
                                    style={{
                                        width: "100%", marginTop: 8, padding: "10px 0",
                                        background: jobDesc.trim() && !loading ? "#6366F1" : "#E5E7EB",
                                        color: jobDesc.trim() && !loading ? "#fff" : "#9CA3AF",
                                        border: "none", borderRadius: 10, fontSize: 13,
                                        fontWeight: 600, cursor: jobDesc.trim() && !loading ? "pointer" : "not-allowed",
                                        fontFamily: "inherit", display: "flex", alignItems: "center",
                                        justifyContent: "center", gap: 6, transition: "all 0.15s",
                                    }}
                                >
                                    <BriefcaseIcon />
                                    {loading ? "Tailoring…" : "Tailor My Resume →"}
                                </button>
                            </div>

                            {tailorResult && !loading && (
                                <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 12 }}>
                                    <MD text={tailorResult} />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(16px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0) scale(1); }
                }
                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); opacity: 0.4; }
                    40%           { transform: scale(1); opacity: 1; }
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
                @keyframes agentPulse {
                    0%, 100% { box-shadow: 0 4px 20px rgba(99,102,241,0.5); }
                    50%      { box-shadow: 0 4px 40px rgba(99,102,241,0.9); }
                }
            `}</style>
        </>
    );
};

export default AIAgent;