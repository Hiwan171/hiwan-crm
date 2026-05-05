import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { mockCalendarEvents } from '../data/mockData';
import { useData } from '../context/DataContext';


const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const EVENT_TYPE_COLOR = { task: '', meeting: 'blue', call: 'green', event: '' };

function getCalDays(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const prevLastDate = new Date(year, month, 0).getDate();
  const days = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    days.push({ date: prevLastDate - i, current: false });
  }
  for (let d = 1; d <= lastDate; d++) {
    days.push({ date: d, current: true });
  }
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({ date: d, current: false });
  }
  return days;
}

export default function CalendarPage() {
  const { setActiveModal, openEditModal } = useData();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());


  const days = getCalDays(year, month);
  const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y-1); } else setMonth(m => m-1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y+1); } else setMonth(m => m+1); };

  const getDateStr = (day) => `${year}-${String(month+1).padStart(2,'0')}-${String(day.date).padStart(2,'0')}`;

  const upcomingEvents = Object.entries(mockCalendarEvents)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 5);

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agenda</h1>
          <p className="page-subtitle">Gerencie reuniões, ligações e follow-ups</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('task')}><Plus size={14} /> Novo Evento</button>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 }}>
        {/* Calendar */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{MONTHS[month]} {year}</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="icon-btn" onClick={prevMonth}><ChevronLeft size={16} /></button>
              <button className="icon-btn" onClick={nextMonth}><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="cal-grid" style={{ marginBottom: 8 }}>
            {DAYS.map(d => <div key={d} className="cal-day-label">{d}</div>)}
          </div>
          <div className="cal-grid">
            {days.map((day, i) => {
              const dateStr = day.current ? getDateStr(day) : null;
              const events = dateStr ? (mockCalendarEvents[dateStr] || []) : [];
              const isToday = dateStr === todayStr;
              return (
                <div key={i} className={`cal-day ${!day.current ? 'other-month' : ''} ${isToday ? 'today' : ''}`}>
                  <div className="cal-day-num">{day.date}</div>
                  {events.slice(0, 2).map((ev, j) => (
                    <div 
                      key={j} 
                      className={`cal-event ${EVENT_TYPE_COLOR[ev.type] || ''}`} 
                      title={ev.title}
                      onClick={(e) => { e.stopPropagation(); openEditModal('task', ev); }}
                      style={{ cursor: 'pointer' }}
                    >
                      {ev.title}
                    </div>

                  ))}
                  {events.length > 2 && (
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>+{events.length - 2} mais</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Events */}
        <div>
          <div className="card" style={{ marginBottom: 12 }}>
            <div className="card-title" style={{ marginBottom: 16 }}>Próximos Eventos</div>
            {upcomingEvents.map(([date, events]) => (
              <div key={date} style={{ marginBottom: 14 }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: '0.05em' }}>
                  {new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase()}
                </div>
                {events.map((ev, i) => (
                  <div 
                    key={i} 
                    onClick={() => openEditModal('task', ev)}
                    style={{ cursor: 'pointer', display: 'flex', gap: 10, padding: '8px 10px', background: 'var(--bg-secondary)', borderRadius: 8, marginBottom: 4, borderLeft: `3px solid ${ev.type === 'meeting' ? 'var(--info)' : ev.type === 'call' ? 'var(--success)' : 'var(--accent)'}`, transition: 'transform 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateX(4px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateX(0)'}
                  >
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{ev.title}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2, textTransform: 'capitalize' }}>{ev.type}</div>
                    </div>
                  </div>

                ))}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>Legenda</div>
            {[['Tarefa', 'var(--accent)'], ['Reunião', 'var(--info)'], ['Ligação', 'var(--success)'], ['Evento', 'var(--warning)']].map(([l, c]) => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: c }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
