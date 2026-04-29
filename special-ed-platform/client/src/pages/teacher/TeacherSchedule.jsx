import { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPlannerEvents, createPlannerEvent, updatePlannerEvent, deletePlannerEvent } from '../../services/teacherService';

/* ════════════════════════════════════════════════════════════════
   📅 TEACHER PLANNER & SCHEDULE — Full Interactive Section
   Tabs: Calendar · Tasks · Deadlines · Weekly
════════════════════════════════════════════════════════════════ */

const TABS = [
  { id: 'calendar', icon: '📅', label: 'Calendar' },
  { id: 'tasks',    icon: '📋', label: 'Tasks' },
  { id: 'deadlines',icon: '⏰', label: 'Deadlines' },
  { id: 'weekly',   icon: '📊', label: 'Weekly' },
];

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const FULL_DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const COLORS = ['#d97706','#7c3aed','#3b82f6','#10b981','#ef4444','#ec4899','#06b6d4','#f59e0b'];
const PRIORITY_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

export default function TeacherPlannerSection({ students = [], darkMode = true, cfg }) {
  const [tab, setTab] = useState('calendar');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [hov, setHov] = useState(null);
  const qc = useQueryClient();

  const D = darkMode;
  const C = cfg?.color || '#d97706';
  const tc = D ? '#fff' : '#1e293b';
  const sc = D ? 'rgba(255,255,255,.45)' : '#64748b';
  const cardBg = D ? 'rgba(255,255,255,.04)' : '#fff';
  const cardBrd = D ? 'rgba(255,255,255,.08)' : '#f1f5f9';

  const { data: plannerRes, isLoading } = useQuery({ refetchInterval: 1000, 
    queryKey: ['teacherPlanner'],
    queryFn: getPlannerEvents,
  });

  const events = useMemo(() => (plannerRes?.data?.events || []).map(e => ({ ...e, date: new Date(e.date) })), [plannerRes]);

  const handleCreate = async (data) => {
    try {
      await createPlannerEvent(data);
      qc.invalidateQueries(['teacherPlanner']);
      setShowForm(false);
    } catch (e) { console.error(e); }
  };

  const handleUpdate = async (id, data) => {
    try {
      await updatePlannerEvent(id, data);
      qc.invalidateQueries(['teacherPlanner']);
      setEditItem(null);
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id) => {
    try {
      await deletePlannerEvent(id);
      qc.invalidateQueries(['teacherPlanner']);
    } catch (e) { console.error(e); }
  };

  const toggleStatus = async (item) => {
    const next = item.status === 'completed' ? 'pending' : item.status === 'in-progress' ? 'completed' : 'in-progress';
    await handleUpdate(item._id, { status: next });
  };

  if (isLoading) return <div style={{ textAlign: 'center', padding: 80, color: C, fontSize: 20, fontFamily: "'Nunito',sans-serif" }}>📅 Loading Planner...</div>;

  return (
    <div style={{ animation: 'cardIn .4s ease', fontFamily: "'Nunito',sans-serif" }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ width: 48, height: 48, borderRadius: 16, background: C + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📅</div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 22, fontWeight: 800, color: tc, margin: 0 }}>Planner & Schedule</h3>
          <p style={{ fontSize: 13, color: sc, margin: 0, fontWeight: 600 }}>Manage your calendar, tasks, deadlines and weekly plan</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }}
          style={{ padding: '12px 24px', borderRadius: 14, border: 'none', background: cfg?.gradient || C, color: darkMode ? '#fff' : '#1e293b', fontWeight: 900, fontSize: 14, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: `0 6px 20px ${C}44`, display: 'flex', alignItems: 'center', gap: 8, transition: 'all .3s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'none'}>
          ＋ New Item
        </button>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, background: D ? 'rgba(255,255,255,.03)' : '#f8fafc', borderRadius: 16, padding: 6, border: `1px solid ${cardBrd}` }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ flex: 1, padding: '12px 8px', borderRadius: 12, border: 'none', background: tab === t.id ? C : 'transparent', color: tab === t.id ? '#fff' : sc, fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all .25s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: tab === t.id ? `0 4px 16px ${C}44` : 'none' }}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* ── Tab Content ── */}
      {tab === 'calendar'  && <CalendarTab events={events} D={D} C={C} tc={tc} sc={sc} cardBg={cardBg} cardBrd={cardBrd} onEdit={i => { setEditItem(i); setShowForm(true); }} onDelete={handleDelete} hov={hov} setHov={setHov} />}
      {tab === 'tasks'     && <TasksTab events={events.filter(e => e.type === 'task')} students={students} D={D} C={C} tc={tc} sc={sc} cardBg={cardBg} cardBrd={cardBrd} toggle={toggleStatus} onDelete={handleDelete} onEdit={i => { setEditItem(i); setShowForm(true); }} hov={hov} setHov={setHov} />}
      {tab === 'deadlines' && <DeadlinesTab events={events.filter(e => e.type === 'deadline')} D={D} C={C} tc={tc} sc={sc} cardBg={cardBg} cardBrd={cardBrd} toggle={toggleStatus} onDelete={handleDelete} hov={hov} setHov={setHov} />}
      {tab === 'weekly'    && <WeeklyTab events={events} D={D} C={C} tc={tc} sc={sc} cardBg={cardBg} cardBrd={cardBrd} onDelete={handleDelete} hov={hov} setHov={setHov} />}

      {/* ── Create/Edit Modal ── */}
      {showForm && <PlannerForm onClose={() => { setShowForm(false); setEditItem(null); }} onSubmit={editItem ? (d) => handleUpdate(editItem._id, d) : handleCreate} item={editItem} students={students} D={D} C={C} tc={tc} sc={sc} tab={tab} />}
    </div>
  );
}

/* ════════════════════════════════════════════
   📅 CALENDAR TAB
════════════════════════════════════════════ */
function CalendarTab({ events, D, C, tc, sc, cardBg, cardBrd, onEdit, onDelete, hov, setHov }) {
  const [cur, setCur] = useState(new Date());
  const [selDay, setSelDay] = useState(null);
  const year = cur.getFullYear(), month = cur.getMonth();
  const first = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const cells = [];
  for (let i = 0; i < first; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(d);

  const dayEvents = (d) => events.filter(e => e.date.getFullYear() === year && e.date.getMonth() === month && e.date.getDate() === d);
  const selectedEvents = selDay ? dayEvents(selDay) : [];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: selDay ? '1fr 340px' : '1fr', gap: 20 }}>
      <div style={{ background: cardBg, border: `1.5px solid ${cardBrd}`, borderRadius: 24, padding: 24, overflow: 'hidden' }}>
        {/* Nav */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <button onClick={() => setCur(new Date(year, month - 1))} style={navBtn(D)}>← Prev</button>
          <h4 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 18, fontWeight: 800, color: tc, margin: 0 }}>{MONTHS[month]} {year}</h4>
          <button onClick={() => setCur(new Date(year, month + 1))} style={navBtn(D)}>Next →</button>
        </div>
        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
          {DAYS.map(d => <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 900, color: C, letterSpacing: 1, padding: '6px 0' }}>{d}</div>)}
        </div>
        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            const evts = dayEvents(d);
            const isSel = selDay === d;
            return (
              <div key={d} onClick={() => setSelDay(isSel ? null : d)}
                onMouseEnter={() => setHov(`d${d}`)} onMouseLeave={() => setHov(null)}
                style={{ padding: '10px 4px', borderRadius: 14, textAlign: 'center', cursor: 'pointer', border: `2px solid ${isSel ? C : isToday ? C + '44' : 'transparent'}`, background: isSel ? C + '18' : hov === `d${d}` ? (D ? 'rgba(255,255,255,.06)' : '#f8fafc') : 'transparent', transition: 'all .2s', minHeight: 56 }}>
                <div style={{ fontSize: 15, fontWeight: isToday ? 900 : 700, color: isToday ? C : tc }}>{d}</div>
                {evts.length > 0 && (
                  <div style={{ display: 'flex', gap: 3, justifyContent: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                    {evts.slice(0, 3).map((e, j) => <div key={j} style={{ width: 7, height: 7, borderRadius: '50%', background: e.color || C }} />)}
                    {evts.length > 3 && <div style={{ fontSize: 8, color: sc, fontWeight: 900 }}>+{evts.length - 3}</div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Side panel */}
      {selDay && (
        <div style={{ background: cardBg, border: `1.5px solid ${cardBrd}`, borderRadius: 24, padding: 20, animation: 'cardIn .3s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h4 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 16, fontWeight: 800, color: tc, margin: 0 }}>{MONTHS[month]} {selDay}</h4>
            <button onClick={() => setSelDay(null)} style={{ background: 'none', border: 'none', fontSize: 18, color: sc, cursor: 'pointer' }}>✕</button>
          </div>
          {selectedEvents.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 30, color: sc, fontSize: 13 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>📭</div>No events this day
            </div>
          ) : selectedEvents.map((e, i) => (
            <div key={e._id || i} style={{ padding: 14, borderRadius: 16, background: D ? 'rgba(255,255,255,.03)' : '#f8fafc', border: `1px solid ${D ? 'rgba(255,255,255,.06)' : '#e2e8f0'}`, marginBottom: 10, borderLeft: `4px solid ${e.color || C}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: tc }}>{e.title}</span>
                <span style={{ fontSize: 9, background: PRIORITY_COLORS[e.priority] + '20', color: PRIORITY_COLORS[e.priority], padding: '2px 8px', borderRadius: 50, fontWeight: 900 }}>{e.priority}</span>
              </div>
              {e.time && <div style={{ fontSize: 11, color: sc, marginBottom: 4 }}>🕐 {e.time}</div>}
              {e.description && <div style={{ fontSize: 11, color: sc }}>{e.description}</div>}
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button onClick={() => onEdit(e)} style={smallBtn(C)}>✏️</button>
                <button onClick={() => onDelete(e._id)} style={smallBtn('#ef4444')}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════
   📋 TASKS TAB
════════════════════════════════════════════ */
function TasksTab({ events, students, D, C, tc, sc, cardBg, cardBrd, toggle, onDelete, onEdit, hov, setHov }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? events : events.filter(e => e.status === filter);
  const counts = { all: events.length, pending: events.filter(e => e.status === 'pending').length, 'in-progress': events.filter(e => e.status === 'in-progress').length, completed: events.filter(e => e.status === 'completed').length };

  const STATUS_CFG = { pending: { bg: '#f59e0b20', col: '#f59e0b', icon: '⏳' }, 'in-progress': { bg: '#3b82f620', col: '#3b82f6', icon: '🔄' }, completed: { bg: '#10b98120', col: '#10b981', icon: '✅' } };

  return (
    <div>
      {/* Filter pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', 'pending', 'in-progress', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: '8px 16px', borderRadius: 12, border: `1.5px solid ${filter === f ? C : (D ? 'rgba(255,255,255,.1)' : '#e2e8f0')}`, background: filter === f ? C : 'transparent', color: filter === f ? '#fff' : tc, fontWeight: 800, fontSize: 12, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all .2s', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: 6 }}>
            {f} <span style={{ background: filter === f ? 'rgba(255,255,255,.3)' : (D ? 'rgba(255,255,255,.08)' : '#f1f5f9'), borderRadius: 50, padding: '1px 8px', fontSize: 10 }}>{counts[f]}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: sc, background: cardBg, borderRadius: 24, border: `2px dashed ${cardBrd}` }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: tc }}>No tasks yet</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>Create your first task to get started!</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {filtered.map((t, idx) => {
            const st = STATUS_CFG[t.status] || STATUS_CFG.pending;
            const studentName = t.studentId?.userId?.name || '';
            return (
              <div key={t._id} onMouseEnter={() => setHov(t._id)} onMouseLeave={() => setHov(null)}
                style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 18, background: hov === t._id ? (D ? 'rgba(255,255,255,.06)' : '#fff') : cardBg, border: `1.5px solid ${hov === t._id ? C + '44' : cardBrd}`, transition: 'all .3s', transform: hov === t._id ? 'translateY(-2px)' : 'none', boxShadow: hov === t._id ? `0 8px 24px ${C}15` : 'none', animation: `cardIn .4s ease ${idx * .05}s both`, textDecoration: t.status === 'completed' ? 'line-through' : 'none' }}>
                <button onClick={() => toggle(t)} style={{ width: 38, height: 38, borderRadius: 12, background: st.bg, border: `2px solid ${st.col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, cursor: 'pointer', flexShrink: 0, transition: 'all .2s' }}>{st.icon}</button>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: t.status === 'completed' ? sc : tc, opacity: t.status === 'completed' ? .6 : 1 }}>{t.title}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                    {studentName && <span style={{ fontSize: 10, background: C + '15', color: C, borderRadius: 50, padding: '2px 8px', fontWeight: 800 }}>👤 {studentName}</span>}
                    <span style={{ fontSize: 10, background: PRIORITY_COLORS[t.priority] + '15', color: PRIORITY_COLORS[t.priority], borderRadius: 50, padding: '2px 8px', fontWeight: 800 }}>{t.priority}</span>
                    {t.date && <span style={{ fontSize: 10, color: sc }}>📅 {new Date(t.date).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => onEdit(t)} style={smallBtn(C)}>✏️</button>
                  <button onClick={() => onDelete(t._id)} style={smallBtn('#ef4444')}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════
   ⏰ DEADLINES TAB
════════════════════════════════════════════ */
function DeadlinesTab({ events, D, C, tc, sc, cardBg, cardBrd, toggle, onDelete, hov, setHov }) {
  const sorted = [...events].sort((a, b) => a.date - b.date);

  const getDaysLeft = (d) => {
    const diff = Math.ceil((new Date(d) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const urgencyColor = (days) => days < 0 ? '#ef4444' : days <= 3 ? '#ef4444' : days <= 7 ? '#f59e0b' : '#10b981';

  return (
    <div>
      {sorted.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: sc, background: cardBg, borderRadius: 24, border: `2px dashed ${cardBrd}` }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>⏰</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: tc }}>No deadlines</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>All caught up! Create a deadline to track due dates.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {sorted.map((e, idx) => {
            const daysLeft = getDaysLeft(e.date);
            const uc = urgencyColor(daysLeft);
            const done = e.status === 'completed';
            return (
              <div key={e._id} onMouseEnter={() => setHov(e._id)} onMouseLeave={() => setHov(null)}
                style={{ background: hov === e._id ? (D ? 'rgba(255,255,255,.06)' : '#fff') : cardBg, border: `1.5px solid ${hov === e._id ? uc + '66' : cardBrd}`, borderRadius: 22, padding: 22, position: 'relative', overflow: 'hidden', transition: 'all .3s', transform: hov === e._id ? 'translateY(-4px)' : 'none', boxShadow: hov === e._id ? `0 12px 32px ${uc}20` : 'none', opacity: done ? .55 : 1, animation: `cardIn .4s ease ${idx * .06}s both` }}>
                {/* Urgency bar */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: uc }} />
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: uc, letterSpacing: 1, textTransform: 'uppercase' }}>
                    {done ? '✅ Completed' : daysLeft < 0 ? '🚨 OVERDUE' : daysLeft === 0 ? '🔴 TODAY' : daysLeft <= 3 ? '⚡ URGENT' : '📌 UPCOMING'}
                  </span>
                  <span style={{ fontSize: 22, fontWeight: 900, fontFamily: "'Plus Jakarta Sans',sans-serif", color: uc }}>
                    {done ? '✓' : daysLeft < 0 ? `${Math.abs(daysLeft)}d late` : `${daysLeft}d`}
                  </span>
                </div>
                <h4 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 16, fontWeight: 800, color: done ? sc : tc, margin: '0 0 6px', textDecoration: done ? 'line-through' : 'none' }}>{e.title}</h4>
                {e.description && <p style={{ fontSize: 12, color: sc, margin: '0 0 10px', lineHeight: 1.5 }}>{e.description}</p>}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 10, background: uc + '15', color: uc, borderRadius: 50, padding: '3px 10px', fontWeight: 800 }}>📅 {new Date(e.date).toLocaleDateString()}</span>
                  <span style={{ fontSize: 10, background: PRIORITY_COLORS[e.priority] + '15', color: PRIORITY_COLORS[e.priority], borderRadius: 50, padding: '3px 10px', fontWeight: 800 }}>{e.priority}</span>
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                    <button onClick={() => toggle(e)} style={smallBtn(done ? '#10b981' : '#3b82f6')}>{done ? '↩' : '✓'}</button>
                    <button onClick={() => onDelete(e._id)} style={smallBtn('#ef4444')}>🗑</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════
   📊 WEEKLY TAB
════════════════════════════════════════════ */
function WeeklyTab({ events, D, C, tc, sc, cardBg, cardBrd, onDelete, hov, setHov }) {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + 1);

  const weekDays = FULL_DAYS.map((name, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return { name, date: d, short: DAYS[(i + 1) % 7] };
  });

  const getEventsForDay = (date) => events.filter(e => {
    const same = e.date.getFullYear() === date.getFullYear() && e.date.getMonth() === date.getMonth() && e.date.getDate() === date.getDate();
    const recurring = e.dayOfWeek === FULL_DAYS[date.getDay() === 0 ? 6 : date.getDay() - 1] && e.recurring;
    return same || recurring;
  });

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(140px, 1fr))', gap: 8, minWidth: 800 }}>
        {weekDays.map((w, di) => {
          const isToday = w.date.toDateString() === now.toDateString();
          const dayEvts = getEventsForDay(w.date);
          return (
            <div key={w.name} style={{ background: cardBg, border: `1.5px solid ${isToday ? C + '66' : cardBrd}`, borderRadius: 18, overflow: 'hidden', transition: 'all .3s', animation: `cardIn .4s ease ${di * .05}s both` }}>
              <div style={{ background: isToday ? C : (D ? 'rgba(255,255,255,.05)' : '#f8fafc'), padding: '10px 12px', textAlign: 'center', borderBottom: `1px solid ${cardBrd}` }}>
                <div style={{ fontSize: 12, fontWeight: 900, color: isToday ? '#fff' : tc, letterSpacing: .5 }}>{w.name}</div>
                <div style={{ fontSize: 10, fontWeight: 700, color: isToday ? 'rgba(255,255,255,.7)' : sc }}>{w.date.getDate()} {MONTHS[w.date.getMonth()].slice(0, 3)}</div>
              </div>
              <div style={{ padding: 8, minHeight: 120, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {dayEvts.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 10, color: sc }}>No items</div>
                ) : dayEvts.map((e, i) => (
                  <div key={e._id || i} onMouseEnter={() => setHov(e._id)} onMouseLeave={() => setHov(null)}
                    style={{ padding: '8px 10px', borderRadius: 10, background: (e.color || C) + '15', borderLeft: `3px solid ${e.color || C}`, fontSize: 11, fontWeight: 700, color: tc, cursor: 'default', transition: 'all .2s', transform: hov === e._id ? 'scale(1.03)' : 'none' }}>
                    <div style={{ fontWeight: 900, fontSize: 11 }}>{e.title}</div>
                    {e.time && <div style={{ fontSize: 9, color: sc, marginTop: 2 }}>🕐 {e.time}</div>}
                    <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
                      <span style={{ fontSize: 8, background: (e.color || C) + '25', color: e.color || C, borderRadius: 50, padding: '1px 6px', fontWeight: 900 }}>{e.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   FORM MODAL
════════════════════════════════════════════ */
function PlannerForm({ onClose, onSubmit, item, students, D, C, tc, sc, tab }) {
  const [type, setType] = useState(item?.type || (tab === 'tasks' ? 'task' : tab === 'deadlines' ? 'deadline' : 'event'));
  const [title, setTitle] = useState(item?.title || '');
  const [desc, setDesc] = useState(item?.description || '');
  const [date, setDate] = useState(item ? new Date(item.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(item?.time || '');
  const [color, setColor] = useState(item?.color || '#d97706');
  const [priority, setPriority] = useState(item?.priority || 'medium');
  const [studentId, setStudentId] = useState(item?.studentId?._id || item?.studentId || '');
  const [dayOfWeek, setDayOfWeek] = useState(item?.dayOfWeek || '');
  const [recurring, setRecurring] = useState(item?.recurring || false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !date) return;
    setLoading(true);
    await onSubmit({ type, title, description: desc, date, time, color, priority, studentId: studentId || null, dayOfWeek, recurring });
    setLoading(false);
  };

  const inp = { width: '100%', padding: 12, borderRadius: 12, border: `1.5px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`, background: D ? 'rgba(255,255,255,.05)' : '#f8fafc', color: tc, fontSize: 13, fontFamily: "'Nunito',sans-serif", outline: 'none', boxSizing: 'border-box' };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(8px)', animation: 'cardIn .25s ease' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflow: 'auto', background: D ? '#1a1f2e' : '#fff', borderRadius: 28, border: `1.5px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`, padding: 28, boxShadow: `0 24px 80px rgba(0,0,0,.4)` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: 20, fontWeight: 800, color: tc, margin: 0 }}>{item ? '✏️ Edit Item' : '＋ New Planner Item'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, color: sc, cursor: 'pointer' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          {/* Type */}
          <div>
            <label style={labelStyle(sc)}>TYPE</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['event', 'task', 'deadline'].map(t => (
                <button key={t} type="button" onClick={() => setType(t)} style={{ flex: 1, padding: 10, borderRadius: 10, border: `1.5px solid ${type === t ? C : (D ? 'rgba(255,255,255,.1)' : '#e2e8f0')}`, background: type === t ? C : 'transparent', color: type === t ? '#fff' : tc, fontWeight: 800, fontSize: 12, cursor: 'pointer', textTransform: 'capitalize' }}>{t === 'event' ? '📅' : t === 'task' ? '📋' : '⏰'} {t}</button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={labelStyle(sc)}>TITLE</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Math class, Submit report..." style={inp} required />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle(sc)}>DESCRIPTION</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Optional details..." style={{ ...inp, minHeight: 70, resize: 'vertical' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle(sc)}>DATE</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} style={inp} required />
            </div>
            <div>
              <label style={labelStyle(sc)}>TIME</label>
              <input value={time} onChange={e => setTime(e.target.value)} placeholder="e.g. 9:00 AM" style={inp} />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label style={labelStyle(sc)}>PRIORITY</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['low', 'medium', 'high'].map(p => (
                <button key={p} type="button" onClick={() => setPriority(p)} style={{ flex: 1, padding: 10, borderRadius: 10, border: `1.5px solid ${priority === p ? PRIORITY_COLORS[p] : (D ? 'rgba(255,255,255,.1)' : '#e2e8f0')}`, background: priority === p ? PRIORITY_COLORS[p] + '20' : 'transparent', color: priority === p ? PRIORITY_COLORS[p] : tc, fontWeight: 800, fontSize: 12, cursor: 'pointer', textTransform: 'capitalize' }}>{p}</button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label style={labelStyle(sc)}>COLOR TAG</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setColor(c)} style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: color === c ? '3px solid #fff' : '3px solid transparent', cursor: 'pointer', transition: 'all .2s', transform: color === c ? 'scale(1.2)' : 'none', boxShadow: color === c ? `0 0 0 3px ${c}44` : 'none' }} />
              ))}
            </div>
          </div>

          {/* Student (for tasks) */}
          {type === 'task' && students.length > 0 && (
            <div>
              <label style={labelStyle(sc)}>ASSIGN TO STUDENT</label>
              <select value={studentId} onChange={e => setStudentId(e.target.value)} style={inp}>
                <option value="">— No student —</option>
                {students.map(s => <option key={s._id} value={s._id}>{s.userId?.name || 'Student'}</option>)}
              </select>
            </div>
          )}

          {/* Weekly */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'end' }}>
            <div>
              <label style={labelStyle(sc)}>DAY OF WEEK (for weekly)</label>
              <select value={dayOfWeek} onChange={e => setDayOfWeek(e.target.value)} style={inp}>
                <option value="">— None —</option>
                {FULL_DAYS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: tc, cursor: 'pointer', padding: '12px 0' }}>
              <input type="checkbox" checked={recurring} onChange={e => setRecurring(e.target.checked)} style={{ width: 18, height: 18, accentColor: C }} /> Recurring weekly
            </label>
          </div>

          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: 15, borderRadius: 16, border: 'none', background: `linear-gradient(135deg, ${C}, ${C}cc)`, color: D ? '#fff' : '#1e293b', fontWeight: 900, fontSize: 15, cursor: 'pointer', fontFamily: "'Plus Jakarta Sans',sans-serif", boxShadow: `0 8px 24px ${C}44`, transition: 'all .3s', marginTop: 4 }}>
            {loading ? '⏳ Saving...' : item ? '✏️ Update Item' : '✅ Create Item'}
          </button>
        </form>
      </div>
    </div>
  );
}

/* ── Helpers ── */
function navBtn(D) {
  return { padding: '8px 16px', borderRadius: 10, border: `1px solid ${D ? 'rgba(255,255,255,.1)' : '#e2e8f0'}`, background: 'transparent', color: D ? '#fff' : '#1e293b', fontWeight: 800, fontSize: 12, cursor: 'pointer', fontFamily: "'Nunito',sans-serif", transition: 'all .2s' };
}

function smallBtn(c) {
  return { width: 30, height: 30, borderRadius: 8, border: `1px solid ${c}44`, background: c + '12', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, cursor: 'pointer', transition: 'all .2s' };
}

function labelStyle(sc) {
  return { fontSize: 10, fontWeight: 900, color: sc, letterSpacing: 1, display: 'block', marginBottom: 6 };
}
