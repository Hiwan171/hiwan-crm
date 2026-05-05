import React, { useState } from 'react';
import { Plus, MoreHorizontal, Calendar, User, DollarSign } from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';


const TAG_COLOR = {
  'Quente': { bg: 'var(--danger-dim)', color: 'var(--danger)' },
  'Novo': { bg: 'var(--info-dim)', color: 'var(--info)' },
  'Morno': { bg: 'var(--warning-dim)', color: 'var(--warning)' },
  'Fechado': { bg: 'var(--success-dim)', color: 'var(--success)' },
};

const COL_COLORS = {
  lead: '#9CA3AF', qualificado: '#F59E0B',
  proposta: '#3B82F6', negociacao: '#8B5CF6', fechado: '#22C55E',
};

export default function Pipeline() {
  const { pipeline, moveDeal, setActiveModal, openEditModal, deleteItem } = useData();


  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const totalValue = Object.values(pipeline).reduce((sum, col) =>
    sum + col.cards.reduce((s, c) => s + parseInt(String(c.value).replace(/\D/g, '') || '0'), 0), 0
  );

  const handleDragStart = (cardId, fromCol) => setDragging({ cardId, fromCol });
  const handleDrop = (toCol) => {
    if (!dragging) return;
    moveDeal(dragging.cardId, dragging.fromCol, toCol);
    setDragging(null); setDragOver(null);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pipeline de Vendas</h1>
          <p className="page-subtitle">
            Total em negociação: <strong style={{ color: 'var(--accent)' }}>R$ {totalValue.toLocaleString('pt-BR')}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('lead')}><Plus size={14} /> Novo Negócio</button>
        </div>

      </div>

      {/* Summary strip */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {Object.entries(pipeline).map(([key, col]) => {
          const colTotal = col.cards.reduce((s, c) => s + parseInt(String(c.value).replace(/\D/g, '') || '0'), 0);
          return (
            <div key={key} style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderTop: `2px solid ${COL_COLORS[key]}`, borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>{col.title}</div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>R$ {colTotal.toLocaleString('pt-BR')}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: 2 }}>{col.cards.length} negócios</div>
            </div>
          );
        })}
      </div>

      {/* Kanban board */}
      <div className="kanban-board">
        {Object.entries(pipeline).map(([colKey, col]) => (
          <div
            key={colKey}
            className="kanban-col"
            onDragOver={e => { e.preventDefault(); setDragOver(colKey); }}
            onDrop={() => handleDrop(colKey)}
            style={{ opacity: dragOver === colKey && dragging?.fromCol !== colKey ? 0.8 : 1 }}
          >
            <div className="kanban-col-header">
              <div className="kanban-col-title">
                <div style={{ width: 8, height: 8, borderRadius: 2, background: COL_COLORS[colKey] }} />
                {col.title}
                <span className="kanban-count">{col.cards.length}</span>
              </div>
              <button className="icon-btn" style={{ width: 24, height: 24 }} onClick={() => setActiveModal('lead')}><Plus size={12} /></button>

            </div>

            <div className="kanban-cards">
              {col.cards.map(card => {
                const tc = TAG_COLOR[card.tag] || { bg: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' };
                return (
                  <div
                    key={card.id}
                    className="kanban-card"
                    draggable
                    onDragStart={() => handleDragStart(card.id, colKey)}
                    onDragEnd={() => { setDragging(null); setDragOver(null); }}
                    style={{ borderLeft: `3px solid ${COL_COLORS[colKey]}`, opacity: dragging?.cardId === card.id ? 0.5 : 1 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div className="kanban-card-title" style={{ flex: 1 }}>{card.title}</div>
                      <ActionMenu onAction={(a) => {
                        if (a === 'delete') {
                          if (window.confirm(`Excluir o negócio ${card.title}?`)) deleteItem('pipeline', card.id);
                        } else if (a === 'edit') {
                          openEditModal('lead', card);
                        } else {
                          alert(`Negócio: ${a}`);
                        }
                      }} />



                    </div>
                    <div className="kanban-card-company">{card.company}</div>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                      <span className="badge" style={{ background: tc.bg, color: tc.color, fontSize: '0.65rem' }}>{card.tag}</span>
                    </div>
                    <div className="kanban-card-footer">
                      <span className="kanban-value">{card.value}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        <User size={10} />{card.owner}
                      </div>
                    </div>
                    <div style={{ marginTop: 8, fontSize: '0.68rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={10} /> {card.daysIn} dias no estágio
                    </div>
                  </div>
                );
              })}

              {/* Add card button */}
              <button
                onClick={() => setActiveModal('lead')}
                style={{ width: '100%', padding: '8px', background: 'rgba(255,255,255,0.03)', border: '1px dashed var(--border)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Plus size={12} /> Adicionar
              </button>

            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
