import { useState } from 'react';
import { Plus, Phone, Mail, Calendar, Star, Check } from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';


const PRIORITY_BADGE = { 'Alta': 'badge-danger', 'Média': 'badge-warning', 'Baixa': 'badge-info' };
const STATUS_BADGE = { 'Pendente': 'badge-muted', 'Em Andamento': 'badge-accent', 'Concluída': 'badge-success' };
const TYPE_ICONS = { call: Phone, email: Mail, meeting: Calendar, task: Star };
const TYPE_COLORS = { call: '#22C55E', email: '#3B82F6', meeting: '#8B5CF6', task: '#F59E0B' };

export default function Tasks() {
  const {
    tasks, setTasks, updateTaskStatus, searchQuery, setActiveModal, openEditModal,
    showToast, confirmAction, deleteWithUndo, isBootLoading
  } = useData();

  const [filter, setFilter] = useState('Todos');

  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.contact.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFilter = filter === 'Todos' || t.status === filter || t.priority === filter;
    return matchSearch && matchFilter;
  });

  const toggleDone = id => updateTaskStatus(id);

  const counts = {
    total: tasks.length,
    done: tasks.filter(t => t.status === 'Concluída').length,
    pending: tasks.filter(t => t.status === 'Pendente').length,
    high: tasks.filter(t => t.priority === 'Alta').length,
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tarefas & Atividades</h1>
          <p className="page-subtitle">{counts.done}/{counts.total} tarefas concluídas</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('task')}><Plus size={14} /> Nova Tarefa</button>

      </div>

      {/* Stats strip */}
      <div className="summary-grid">
        {[
          ['Total', counts.total, '#FF6B2B'],
          ['Pendentes', counts.pending, '#F59E0B'],
          ['Alta Prioridade', counts.high, '#EF4444'],
          ['Concluídas', counts.done, '#22C55E'],
        ].map(([label, val, color]) => (
          <div key={label} className="card" style={{ padding: '14px 16px' }}>
            <div style={{ fontWeight: 800, fontSize: '1.6rem', color }}>{val}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['Todos', 'Pendente', 'Em Andamento', 'Concluída', 'Alta'].map(f => (
          <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ background: filter === f ? 'var(--accent)' : 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: filter === f ? 'white' : 'var(--text-secondary)', padding: '6px 14px', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 500 }}>
            {f}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {isBootLoading && Array.from({ length: 5 }).map((_, index) => (
          <div className="skeleton-row" key={`task-skeleton-${index}`} />
        ))}

        {!isBootLoading && filtered.length === 0 && (
          <div className="empty-state premium-empty">
            <strong>Nenhuma tarefa encontrada</strong>
            <span>Ajuste os filtros ou crie um novo follow-up.</span>
          </div>
        )}

        {!isBootLoading && filtered.map(task => {
          const TypeIcon = TYPE_ICONS[task.type] || Star;
          const typeColor = TYPE_COLORS[task.type] || '#FF6B2B';
          const isDone = task.status === 'Concluída';
          return (
            <div key={task.id} className="card" style={{ padding: '14px 18px', opacity: isDone ? 0.65 : 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <button
                  onClick={() => toggleDone(task.id)}
                  style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${isDone ? 'var(--success)' : 'var(--border)'}`, background: isDone ? 'var(--success)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s' }}
                >
                  {isDone && <Check size={12} color="white" />}
                </button>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${typeColor}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <TypeIcon size={15} color={typeColor} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', textDecoration: isDone ? 'line-through' : 'none', color: isDone ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                    {task.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {task.contact} · Vence: {task.due}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={`badge ${PRIORITY_BADGE[task.priority]}`}>{task.priority}</span>
                  <span className={`badge ${STATUS_BADGE[task.status]}`}>{task.status}</span>
                  <ActionMenu 
                    onAction={(a) => {
                      if (a === 'delete') {
                        confirmAction({
                          title: 'Remover tarefa?',
                          message: `${task.title} sera removida da agenda. Voce podera desfazer logo apos a exclusao.`,
                          confirmLabel: 'Remover',
                          danger: true,
                          onConfirm: () => deleteWithUndo('tasks', task, task.title),
                        });
                      } else if (a === 'edit') {
                        openEditModal('task', task);
                      } else if (a === 'duplicate') {
                        setTasks(prev => [{
                          ...task,
                          id: Math.max(0, ...prev.map(item => Number(item.id)).filter(Number.isFinite)) + 1,
                          title: `${task.title} (Cópia)`,
                          status: 'Pendente',
                        }, ...prev]);
                        showToast('Tarefa duplicada.', 'success');
                      } else if (a === 'view' || a === 'history') {
                        showToast(`${task.title} vence em ${task.due || 'data não definida'}.`);
                      } else {
                        showToast(`Ação "${a}" executada.`);
                      }
                    }}
                  />


                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
