import { useState } from 'react';
import { api } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';

export default function TestimonialForm({ cfg, darkMode }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [errorMsg, setErrorMsg] = useState('');

  const D = darkMode;
  const C = cfg.color;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.5)" : "#64748b";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (content.length < 10) {
      setErrorMsg("Please write at least 10 characters.");
      setStatus('error');
      return;
    }
    setStatus('loading');
    try {
      const res = await api.post('/testimonials', { content, rating });
      if (res.data?.success) {
        setStatus('success');
        setContent('');
        setRating(5);
      } else {
        throw new Error("Failed to submit");
      }
    } catch (e) {
      setStatus('error');
      setErrorMsg(e.response?.data?.message || e.message);
    }
  };

  if (status === 'success') {
    return (
      <div style={{ animation: "cardIn .4s ease", textAlign: 'center', padding: '60px 20px', background: D ? "rgba(255,255,255,.03)" : "#fff", borderRadius: 24, border: `1.5px solid ${D ? "rgba(255,255,255,.08)" : "#f1f5f9"}` }}>
        <div style={{ fontSize: 60, marginBottom: 16, animation: "mascotPop .5s ease" }}>🎉</div>
        <h3 style={{ fontFamily: cfg.fontHead, fontSize: 24, color: C, margin: "0 0 8px" }}>Thank You!</h3>
        <p style={{ fontSize: 14, color: sc, fontFamily: "'Nunito',sans-serif", maxWidth: 400, margin: '0 auto 20px' }}>
          Your story has been submitted and is now visible on the platform!
        </p>
        <button onClick={() => setStatus('idle')} style={{ padding: "10px 20px", borderRadius: 12, border: "none", background: C+"22", color: C, fontWeight: 800, cursor: "pointer", fontFamily: "'Nunito',sans-serif" }}>
          Write Another
        </button>
      </div>
    );
  }

  return (
    <div style={{ animation: "cardIn .4s ease", maxWidth: 600, margin: '0 auto' }}>
      <div style={{ marginBottom: 25, textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, borderRadius: 20, background: C+"15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: '0 auto 16px' }}>🌟</div>
        <h3 style={{ fontFamily: cfg.fontHead, fontSize: 24, color: tc, margin: "0 0 8px" }}>Share Your Story</h3>
        <p style={{ fontSize: 14, color: sc, fontWeight: 600, margin: 0, fontFamily: "'Nunito',sans-serif" }}>
          How has this platform helped {user?.role === 'parent' ? 'your child' : user?.role === 'student' ? 'you' : 'your students'}? Share your experience with the world!
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ background: D ? "rgba(255,255,255,.03)" : "#fff", border: `1.5px solid ${D ? "rgba(255,255,255,.08)" : "#f1f5f9"}`, borderRadius: 24, padding: "30px", boxShadow: "0 10px 30px rgba(0,0,0,.03)" }}>
        
        {status === 'error' && (
          <div style={{ background: "#ef444422", color: "#ef4444", padding: "12px", borderRadius: 12, fontSize: 13, fontWeight: 800, marginBottom: 20, textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}

        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 10 }}>RATE YOUR EXPERIENCE</label>
          <div style={{ display: "flex", gap: 10 }}>
            {[1, 2, 3, 4, 5].map(v => (
              <button key={v} type="button" onClick={() => setRating(v)}
                style={{
                  flex: 1, padding: "12px 0", borderRadius: 14, cursor: "pointer", transition: "all .2s",
                  border: `1.5px solid ${rating === v ? C : D ? "rgba(255,255,255,.1)" : "#e2e8f0"}`,
                  background: rating === v ? C : "transparent",
                  color: rating === v ? "#fff" : tc, fontSize: 18
                }}>
                {rating >= v ? '⭐' : '☆'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1, display: "block", marginBottom: 10 }}>YOUR STORY</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your testimonial here..."
            style={{
              width: "100%", padding: 16, borderRadius: 16, border: `1.5px solid ${D ? "rgba(255,255,255,.1)" : "#e2e8f0"}`,
              background: D ? "rgba(255,255,255,.05)" : "#f8fafc", color: tc, fontSize: 14,
              fontFamily: "'Nunito',sans-serif", minHeight: 120, outline: "none", transition: "border .2s", boxSizing: 'border-box'
            }}
            onFocus={e => e.target.style.borderColor = C}
            onBlur={e => e.target.style.borderColor = D ? "rgba(255,255,255,.1)" : "#e2e8f0"}
          />
        </div>

        <button type="submit" disabled={status === 'loading'} style={{
          width: "100%", padding: "16px", borderRadius: 16, border: "none",
          background: cfg.gradient, color: "#fff", fontWeight: 900, fontSize: 15,
          cursor: status === 'loading' ? 'not-allowed' : 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif",
          boxShadow: `0 8px 24px ${C}44`, transition: "all .3s", opacity: status === 'loading' ? 0.7 : 1
        }}>
          {status === 'loading' ? "Submitting..." : "Submit Story"}
        </button>
      </form>
    </div>
  );
}
