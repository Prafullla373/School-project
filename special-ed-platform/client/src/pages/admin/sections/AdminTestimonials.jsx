import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/apiClient';

export default function AdminTestimonials({ darkMode }) {
  const D = darkMode;
  const tc = D ? "#fff" : "#1e293b";
  const sc = D ? "rgba(255,255,255,.5)" : "#64748b";

  const { data: res, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['adminTestimonials'],
    queryFn: () => api.get('/testimonials/admin')
  });

  const testimonials = res?.data?.data || [];

  if (isLoading) return <div style={{ textAlign: "center", padding: 60, color: tc }}>Loading Testimonials...</div>;

  return (
    <div style={{ animation: "cardIn .4s ease" }}>
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 24, color: tc, margin: "0 0 6px" }}>⭐ Testimonials</h3>
        <p style={{ fontSize: 14, color: sc, margin: 0 }}>View user stories that are currently visible on the landing page.</p>
      </div>

      <div style={{ background: D ? "rgba(255,255,255,.03)" : "#fff", borderRadius: 24, border: `1px solid ${D ? "rgba(255,255,255,.08)" : "#f1f5f9"}`, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: D ? "rgba(255,255,255,.02)" : "#f8fafc", borderBottom: `2px solid ${D ? "rgba(255,255,255,.05)" : "#e2e8f0"}` }}>
              <th style={{ padding: "16px", textAlign: "left", fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1 }}>USER</th>
              <th style={{ padding: "16px", textAlign: "left", fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1 }}>STORY</th>
              <th style={{ padding: "16px", textAlign: "left", fontSize: 11, fontWeight: 900, color: sc, letterSpacing: 1 }}>RATING</th>
            </tr>
          </thead>
          <tbody>
            {testimonials.length === 0 && (
              <tr><td colSpan={3} style={{ padding: 40, textAlign: "center", color: sc }}>No testimonials submitted yet.</td></tr>
            )}
            {testimonials.map(t => (
              <tr key={t._id} style={{ borderBottom: `1px solid ${D ? "rgba(255,255,255,.05)" : "#f1f5f9"}` }}>
                <td style={{ padding: "16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#3b82f622", display: "flex", alignItems: "center", justifyContent: "center", color: "#3b82f6", fontWeight: 800 }}>
                      {t.userId?.profilePhoto ? <img src={t.userId.profilePhoto} alt="" style={{ width:"100%", height:"100%", borderRadius:"50%", objectFit:"cover" }} /> : (t.userId?.name?.[0] || 'U')}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: tc }}>{t.userId?.name || 'Unknown'}</div>
                      <div style={{ fontSize: 11, color: sc, textTransform: 'capitalize' }}>{t.role}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: "16px", maxWidth: 300 }}>
                  <div style={{ fontSize: 13, color: tc, lineHeight: 1.5 }}>{t.content}</div>
                  <div style={{ fontSize: 10, color: sc, marginTop: 4 }}>{new Date(t.createdAt).toLocaleDateString()}</div>
                </td>
                <td style={{ padding: "16px", color: "#f59e0b", fontSize: 13, fontWeight: 800 }}>
                  ★ {t.rating}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
