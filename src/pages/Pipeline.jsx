import { useMemo, useState } from 'react';
import {
  AlertTriangle, ArrowRight, Calendar, CheckCircle2, Clock, Mail, Phone,
  Plus, StickyNote, Target, TrendingUp, User, XCircle, Compass, AlertCircle, FileText
} from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';
import ProposalModal from '../components/ProposalModal';


const TAG_COLOR = {
  Quente: { bg: 'var(--danger-dim)', color: 'var(--danger)' },
  Novo: { bg: 'var(--info-dim)', color: 'var(--info)' },
  Morno: { bg: 'var(--warning-dim)', color: 'var(--warning)' },
  Frio: { bg: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' },
  Fechado: { bg: 'var(--success-dim)', color: 'var(--success)' },
};

const COL_COLORS = {
  lead: '#9CA3AF',
  qualificado: '#F59E0B',
  proposta: '#3B82F6',
  negociacao: '#8B5CF6',
  fechado: '#22C55E',
  perdido: '#EF4444',
};

const STAGE_PROBABILITY = {
  lead: 15,
  qualificado: 35,
  proposta: 55,
  negociacao: 78,
  fechado: 100,
  perdido: 0,
};

const ACTIVITY_META = {
  call: { icon: Phone, color: 'var(--success)', bg: 'var(--success-dim)' },
  email: { icon: Mail, color: 'var(--info)', bg: 'var(--info-dim)' },
  note: { icon: StickyNote, color: 'var(--warning)', bg: 'var(--warning-dim)' },
  stage: { icon: ArrowRight, color: 'var(--accent)', bg: 'var(--accent-dim)' },
  won: { icon: CheckCircle2, color: 'var(--success)', bg: 'var(--success-dim)' },
  lost: { icon: XCircle, color: 'var(--danger)', bg: 'var(--danger-dim)' },
  deal: { icon: TrendingUp, color: 'var(--accent)', bg: 'var(--accent-dim)' },
  task: { icon: Calendar, color: 'var(--warning)', bg: 'var(--warning-dim)' },
};

const parseCurrency = (value) => Number(String(value || '').replace(/\D/g, '')) || 0;
const formatCurrency = (value) => `R$ ${value.toLocaleString('pt-BR')}`;
const todayIso = () => new Date().toISOString().split('T')[0];

function getStalledLevel(daysIn) {
  if (daysIn >= 14) return { label: 'Crítico', color: 'var(--danger)', bg: 'var(--danger-dim)' };
  if (daysIn >= 7) return { label: 'Atenção', color: 'var(--warning)', bg: 'var(--warning-dim)' };
  return { label: 'Saudável', color: 'var(--success)', bg: 'var(--success-dim)' };
}

export default function Pipeline() {
  const {
    pipeline, setPipeline, moveDeal, setActiveModal, openEditModal, deleteItem,
    showToast, contactActivities, logContactActivity, createFollowUpTask, contacts,
    confirmAction
  } = useData();

  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [selectedDealId, setSelectedDealId] = useState(null);
  const [dealNote, setDealNote] = useState('');
  const [isProposalModalOpen, setIsProposalModalOpen] = useState(false);


  const stageEntries = useMemo(() => Object.entries(pipeline), [pipeline]);
  const allDeals = useMemo(() => stageEntries.flatMap(([stageKey, col]) =>
    col.cards.map(card => ({ ...card, stageKey, stageTitle: col.title }))
  ), [stageEntries]);

  const selectedDeal = allDeals.find(deal => deal.id === selectedDealId);
  const selectedContact = selectedDeal
    ? contacts.find(contact => contact.company === selectedDeal.company)
    : null;
  const selectedActivities = selectedDeal
    ? contactActivities
      .filter(activity => activity.dealId === selectedDeal.id || activity.company === selectedDeal.company)
      .slice(0, 6)
    : [];

  const metrics = useMemo(() => {
    const openDeals = allDeals.filter(deal => !['fechado', 'perdido'].includes(deal.stageKey));
    const totalValue = openDeals.reduce((sum, deal) => sum + parseCurrency(deal.value), 0);
    const weighted = openDeals.reduce((sum, deal) => {
      const probability = Number(deal.probability ?? STAGE_PROBABILITY[deal.stageKey] ?? 0);
      return sum + (parseCurrency(deal.value) * probability / 100);
    }, 0);
    const stalled = openDeals.filter(deal => Number(deal.daysIn) >= 7).length;
    const won = allDeals.filter(deal => deal.stageKey === 'fechado').length;
    const lost = allDeals.filter(deal => deal.stageKey === 'perdido').length;
    const winRate = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : 100;

    return { totalValue, weighted, stalled, winRate, openDeals: openDeals.length };
  }, [allDeals]);

  const handleDragStart = (cardId, fromCol) => setDragging({ cardId, fromCol });
  const handleDrop = (toCol) => {
    if (!dragging) return;
    moveDeal(dragging.cardId, dragging.fromCol, toCol);
    setDragging(null);
    setDragOver(null);
    showToast(`Negócio movido para ${pipeline[toCol].title}.`, 'success');
  };

  const updateDeal = (updatedDeal) => {
    setPipeline(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(stageKey => {
        next[stageKey] = {
          ...next[stageKey],
          cards: next[stageKey].cards.map(card => card.id === updatedDeal.id ? updatedDeal : card),
        };
      });
      return next;
    });
  };

  const moveSelectedDeal = (toStage) => {
    if (!selectedDeal || selectedDeal.stageKey === toStage) return;
    moveDeal(selectedDeal.id, selectedDeal.stageKey, toStage);
    showToast(`Negócio movido para ${pipeline[toStage].title}.`, 'success');
  };

  const logDealActivity = (type, title, description) => {
    if (!selectedDeal) return;
    logContactActivity({
      contactId: selectedContact?.id,
      contactName: selectedContact?.name,
      company: selectedDeal.company,
      dealId: selectedDeal.id,
      type,
      title,
      description,
    });
    showToast('Atividade registrada na timeline.', 'success');
  };

  const saveDealNote = () => {
    if (!dealNote.trim()) return;
    logDealActivity('note', 'Nota no negócio', dealNote.trim());
    setDealNote('');
  };

  const scheduleDealFollowUp = () => {
    if (!selectedDeal) return;
    const task = createFollowUpTask({
      contactName: selectedContact?.name,
      company: selectedDeal.company,
      title: `Follow-up: ${selectedDeal.title}`,
      due: todayIso(),
      priority: Number(selectedDeal.daysIn) >= 7 ? 'Alta' : 'Média',
      type: 'call',
    });
    logDealActivity('task', 'Follow-up agendado', `${task.title} criado para hoje.`);
    showToast('Follow-up criado na agenda.', 'success');
  };

  const duplicateDeal = (card, colKey) => {
    setPipeline(prev => ({
      ...prev,
      [colKey]: {
        ...prev[colKey],
        cards: [{
          ...card,
          id: `${card.id}-copy-${prev[colKey].cards.length + 1}`,
          title: `${card.title} (Cópia)`,
          daysIn: 0,
        }, ...prev[colKey].cards],
      },
    }));
    showToast('Negócio duplicado no pipeline.', 'success');
  };

  const removeDeal = (card, colKey) => {
    confirmAction({
      title: 'Remover negócio?',
      message: `${card.title} será removido do pipeline. Você poderá desfazer logo após a exclusão.`,
      confirmLabel: 'Remover',
      danger: true,
      onConfirm: () => {
        deleteItem('pipeline', card.id);
        if (selectedDealId === card.id) setSelectedDealId(null);
        showToast(`${card.title} removido.`, 'warning', {
          label: 'Desfazer',
          onClick: () => setPipeline(prev => ({
            ...prev,
            [colKey]: {
              ...prev[colKey],
              cards: prev[colKey].cards.some(item => item.id === card.id)
                ? prev[colKey].cards
                : [card, ...prev[colKey].cards],
            },
          })),
        });
      },
    });
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Pipeline de Vendas</h1>
          <p className="page-subtitle">
            {metrics.openDeals} negócios abertos · Forecast ponderado <strong style={{ color: 'var(--accent)' }}>{formatCurrency(Math.round(metrics.weighted))}</strong>
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('deal')}><Plus size={14} /> Novo Negócio</button>
      </div>

      <div className="pipeline-metrics">
        {[
          ['Pipeline aberto', formatCurrency(metrics.totalValue), TrendingUp, 'var(--accent)', 'var(--accent-dim)'],
          ['Forecast ponderado', formatCurrency(Math.round(metrics.weighted)), Target, 'var(--info)', 'var(--info-dim)'],
          ['Negócios parados', metrics.stalled, AlertTriangle, metrics.stalled ? 'var(--warning)' : 'var(--success)', metrics.stalled ? 'var(--warning-dim)' : 'var(--success-dim)'],
          ['Win rate', `${metrics.winRate}%`, CheckCircle2, 'var(--success)', 'var(--success-dim)'],
        ].map(([label, value, Icon, color, bg]) => (
          <div className="pipeline-metric" key={label}>
            <div className="pipeline-metric-icon" style={{ background: bg, color }}>
              <Icon size={18} />
            </div>
            <div>
              <div className="pipeline-metric-value">{value}</div>
              <div className="pipeline-metric-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="pipeline-stage-strip">
        {stageEntries.map(([key, col]) => {
          const colTotal = col.cards.reduce((sum, card) => sum + parseCurrency(card.value), 0);
          const probability = STAGE_PROBABILITY[key] ?? 0;
          return (
            <div key={key} className="pipeline-stage-summary" style={{ borderTop: `2px solid ${COL_COLORS[key]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{col.title}</span>
                <strong>{col.cards.length}</strong>
              </div>
              <div style={{ fontWeight: 800, marginTop: 6 }}>{formatCurrency(colTotal)}</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>{probability}% probabilidade</div>
            </div>
          );
        })}
      </div>

      <div className="kanban-board premium-kanban">
        {stageEntries.map(([colKey, col]) => (
          <div
            key={colKey}
            className="kanban-col"
            onDragOver={event => { event.preventDefault(); setDragOver(colKey); }}
            onDrop={() => handleDrop(colKey)}
            style={{ opacity: dragOver === colKey && dragging?.fromCol !== colKey ? 0.8 : 1 }}
          >
            <div className="kanban-col-header">
              <div className="kanban-col-title">
                <div style={{ width: 8, height: 8, borderRadius: 2, background: COL_COLORS[colKey] }} />
                {col.title}
                <span className="kanban-count">{col.cards.length}</span>
              </div>
              <button className="icon-btn" style={{ width: 24, height: 24 }} onClick={() => setActiveModal('deal')} title={`Adicionar em ${col.title}`} aria-label={`Adicionar negócio em ${col.title}`}><Plus size={12} /></button>
            </div>

            <div className="kanban-cards">
              {col.cards.length === 0 && (
                <div className="empty-state kanban-empty">
                  Nenhum negócio nesta etapa.
                </div>
              )}
              {col.cards.map(card => {
                const tagColor = TAG_COLOR[card.tag] || { bg: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' };
                const stalled = getStalledLevel(Number(card.daysIn) || 0);
                const probability = Number(card.probability ?? STAGE_PROBABILITY[colKey] ?? 0);

                return (
                  <div
                    key={card.id}
                    className={`kanban-card premium-deal-card ${selectedDealId === card.id ? 'selected' : ''}`}
                    draggable
                    onClick={() => setSelectedDealId(card.id)}
                    onDragStart={() => handleDragStart(card.id, colKey)}
                    onDragEnd={() => { setDragging(null); setDragOver(null); }}
                    style={{ borderLeft: `3px solid ${COL_COLORS[colKey]}`, opacity: dragging?.cardId === card.id ? 0.5 : 1 }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div className="kanban-card-title" style={{ flex: 1 }}>{card.title}</div>
                      <div onClick={event => event.stopPropagation()}>
                        <ActionMenu onAction={(action) => {
                          if (action === 'delete') {
                            removeDeal(card, colKey);
                          } else if (action === 'edit') {
                            openEditModal('deal', card);
                          } else if (action === 'duplicate') {
                            duplicateDeal(card, colKey);
                          } else {
                            setSelectedDealId(card.id);
                          }
                        }} />
                      </div>
                    </div>

                    <div className="kanban-card-company">{card.company}</div>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
                      <span className="badge" style={{ background: tagColor.bg, color: tagColor.color, fontSize: '0.65rem' }}>{card.tag}</span>
                      <span className="badge" style={{ background: stalled.bg, color: stalled.color, fontSize: '0.65rem' }}>{stalled.label}</span>
                    </div>

                    <div className="deal-probability-row">
                      <span>{probability}%</span>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${probability}%`, background: COL_COLORS[colKey] }} />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, margin: '8px 0', fontSize: '0.72rem' }}>
                      {card.source && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                          <Compass size={12} color="var(--accent)" />
                          <span>Origem: <strong>{card.source}</strong></span>
                        </div>
                      )}
                      {colKey === 'perdido' && card.lossReason && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--danger)' }}>
                          <AlertCircle size={12} />
                          <span>Perda: <strong>{card.lossReason}</strong></span>
                        </div>
                      )}
                    </div>

                    <div className="kanban-card-footer">
                      <span className="kanban-value">{card.value}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        <User size={10} />{card.owner}
                      </div>
                    </div>
                    <div className="deal-next-step">
                      <Clock size={10} /> {card.nextStep || `${card.daysIn} dias no estágio`}
                    </div>
                  </div>
                );
              })}

              <button
                onClick={() => setActiveModal('deal')}
                style={{ width: '100%', padding: '8px', background: 'rgba(255,255,255,0.03)', border: '1px dashed var(--border)', borderRadius: 8, color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <Plus size={12} /> Adicionar
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedDeal && (
        <div className="deal-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 18 }}>
            <div>
              <div className="badge" style={{ background: `${COL_COLORS[selectedDeal.stageKey]}20`, color: COL_COLORS[selectedDeal.stageKey], marginBottom: 10 }}>
                {selectedDeal.stageTitle}
              </div>
              <h2 style={{ fontSize: '1.1rem', lineHeight: 1.25 }}>{selectedDeal.title}</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{selectedDeal.company}</p>
            </div>
            <button className="icon-btn" onClick={() => setSelectedDealId(null)} title="Fechar detalhes" aria-label="Fechar detalhes">×</button>
          </div>

          <div className="deal-drawer-grid">
            <div>
              <span>Valor</span>
              <strong>{selectedDeal.value}</strong>
            </div>
            <div>
              <span>Probabilidade</span>
              <strong>{Number(selectedDeal.probability ?? STAGE_PROBABILITY[selectedDeal.stageKey])}%</strong>
            </div>
            <div>
              <span>Responsável</span>
              <strong>{selectedDeal.owner}</strong>
            </div>
            <div>
              <span>Parado há</span>
              <strong>{selectedDeal.daysIn} dias</strong>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Próximo passo</label>
            <input
              className="input-field"
              value={selectedDeal.nextStep || ''}
              onChange={event => updateDeal({ ...selectedDeal, nextStep: event.target.value })}
              placeholder="Ex: Enviar proposta revisada"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => logDealActivity('call', 'Ligação registrada', `Ligação sobre ${selectedDeal.title}.`)}><Phone size={13} /> Registrar ligação</button>
            <button className="btn btn-secondary btn-sm" onClick={() => logDealActivity('email', 'E-mail enviado', `E-mail enviado sobre ${selectedDeal.title}.`)}><Mail size={13} /> Registrar e-mail</button>
            <button className="btn btn-secondary btn-sm" onClick={scheduleDealFollowUp}><Calendar size={13} /> Follow-up hoje</button>
            <button className="btn btn-secondary btn-sm" onClick={() => openEditModal('deal', selectedDeal)}><Target size={13} /> Editar negócio</button>
            {selectedDeal.stageKey === 'proposta' && (
              <button className="btn btn-primary btn-sm" style={{ gridColumn: 'span 2', background: 'var(--info)' }} onClick={() => setIsProposalModalOpen(true)}>
                <FileText size={13} /> Gerar Proposta Comercial
              </button>
            )}
          </div>



          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 18 }}>
            <button className="btn btn-primary btn-sm" onClick={() => moveSelectedDeal('fechado')}><CheckCircle2 size={13} /> Marcar ganho</button>
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => moveSelectedDeal('perdido')}><XCircle size={13} /> Marcar perdido</button>
          </div>

          <div className="input-group">
            <label className="input-label">Adicionar nota</label>
            <textarea
              className="input-field"
              value={dealNote}
              onChange={event => setDealNote(event.target.value)}
              placeholder="Registre uma observação importante deste negócio..."
              style={{ minHeight: 86, resize: 'none' }}
            />
          </div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginBottom: 18 }} onClick={saveDealNote}>Salvar nota na timeline</button>

          <div className="drawer-section-title">Timeline comercial</div>
          <div className="timeline-list compact">
            {selectedActivities.length === 0 ? (
              <div className="empty-state">Nenhuma atividade registrada para este negócio.</div>
            ) : selectedActivities.map(activity => {
              const meta = ACTIVITY_META[activity.type] || ACTIVITY_META.note;
              const Icon = meta.icon;
              return (
                <div className="timeline-item" key={activity.id}>
                  <div className="timeline-icon" style={{ color: meta.color, background: meta.bg }}><Icon size={14} /></div>
                  <div>
                    <div className="timeline-title">{activity.title}</div>
                    <div className="timeline-desc">{activity.description}</div>
                    <div className="timeline-meta">{activity.author} · {new Date(activity.createdAt).toLocaleDateString('pt-BR')}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {isProposalModalOpen && selectedDeal && (
        <ProposalModal deal={selectedDeal} onClose={() => setIsProposalModalOpen(false)} />
      )}
    </div>

  );
}
