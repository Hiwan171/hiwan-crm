import { useState, useMemo } from 'react';
import { 
  ArrowLeft, Mail, Phone, Building2, Tag, Calendar, Clock, 
  Plus, Edit, Trash2, MoreVertical, MessageSquare, 
  CheckCircle2, XCircle, TrendingUp, Filter, Search, FileText
} from 'lucide-react';
import { useData } from '../context/DataContext';
import ProposalModal from '../components/ProposalModal';


export default function ContactProfile({ onBack }) {
  const { 
    contacts, setContacts, contactActivities, logContactActivity, 
    tasks, pipeline, openEditModal, showToast, confirmAction 
  } = useData();
  
  // For demo purposes, we'll pick the first contact or a state-stored one
  // In a real app, this would be based on an ID from the URL or global state
  const [selectedId, setSelectedId] = useState(contacts[0]?.id);
  const contact = contacts.find(c => c.id === selectedId) || contacts[0];

  const [activeTab, setActiveTab] = useState('timeline');
  const [note, setNote] = useState('');
  const [proposalDeal, setProposalDeal] = useState(null);


  const activities = useMemo(() => {
    return contactActivities
      .filter(a => a.contactId === contact?.id || a.contactName === contact?.name)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [contactActivities, contact]);

  const contactTasks = useMemo(() => {
    return tasks.filter(t => t.contact === contact?.name);
  }, [tasks, contact]);

  const contactDeals = useMemo(() => {
    return Object.entries(pipeline).flatMap(([stageKey, stage]) => 
      stage.cards
        .filter(c => c.company === contact?.company)
        .map(c => ({ ...c, stageKey }))
    );
  }, [pipeline, contact]);


  const handleLogActivity = (type, title, description) => {
    logContactActivity({
      contactId: contact.id,
      contactName: contact.name,
      company: contact.company,
      type,
      title,
      description,
    });
    showToast('Atividade registrada.', 'success');
  };

  const handleAddNote = () => {
    if (!note.trim()) return;
    handleLogActivity('note', 'Nota adicionada', note.trim());
    setNote('');
  };

  if (!contact) return <div className="page-content">Contato não encontrado.</div>;

  return (
    <div className="page-content" style={{ padding: 0, background: 'var(--bg-app)' }}>
      {/* Top Header */}
      <div style={{ 
        padding: '16px 24px', 
        background: 'var(--bg-card)', 
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="icon-btn" onClick={onBack}><ArrowLeft size={20} /></button>
          <div className="avatar avatar-lg" style={{ width: 48, height: 48, fontSize: '1.2rem' }}>{contact.initials}</div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{contact.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 2 }}>
              <span>{contact.company}</span>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--border)' }} />
              <span>{contact.status}</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => openEditModal('contact', contact)}><Edit size={14} /> Editar</button>
          <button className="btn btn-primary btn-sm"><Plus size={14} /> Novo Negócio</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 300px', height: 'calc(100vh - 140px)', overflow: 'hidden' }}>
        
        {/* Left Column: Info */}
        <div style={{ borderRight: '1px solid var(--border)', padding: 24, overflowY: 'auto' }}>
          <div className="drawer-section">
            <div className="drawer-section-title">Informações de Contato</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="info-item">
                <label><Mail size={14} /> E-mail</label>
                <div style={{ fontWeight: 500 }}>{contact.email}</div>
              </div>
              <div className="info-item">
                <label><Phone size={14} /> Telefone</label>
                <div style={{ fontWeight: 500 }}>{contact.phone}</div>
              </div>
              <div className="info-item">
                <label><Building2 size={14} /> Empresa</label>
                <div style={{ fontWeight: 500, color: 'var(--accent)', cursor: 'pointer' }}>{contact.company}</div>
              </div>
              <div className="info-item">
                <label><Tag size={14} /> Classificação</label>
                <div>
                  <span className={`badge badge-${contact.tag === 'VIP' ? 'success' : 'info'}`} style={{ fontSize: '0.7rem' }}>
                    {contact.tag}
                  </span>
                </div>
              </div>
              <div className="info-item">
                <label><Clock size={14} /> Último Contato</label>
                <div style={{ fontWeight: 500 }}>{contact.lastContact}</div>
              </div>
            </div>
          </div>

          <div className="drawer-section" style={{ marginTop: 24 }}>
            <div className="drawer-section-title">Tags</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['SaaS', 'Decisor', 'Q2_2026', 'Interesse_IA'].map(t => (
                <span key={t} className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', fontSize: '0.65rem' }}>#{t}</span>
              ))}
              <button style={{ border: '1px dashed var(--border)', background: 'none', color: 'var(--text-muted)', fontSize: '0.65rem', padding: '2px 8px', borderRadius: 4, cursor: 'pointer' }}>+ Tag</button>
            </div>
          </div>
        </div>

        {/* Middle Column: Timeline & Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="tabs" style={{ padding: '0 24px', borderBottom: '1px solid var(--border)', height: 48 }}>
            {[
              { id: 'timeline', label: 'Timeline', icon: MessageSquare },
              { id: 'tasks', label: 'Tarefas', icon: Calendar },
              { id: 'deals', label: 'Negócios', icon: TrendingUp },
            ].map(tab => (
              <button 
                key={tab.id} 
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                style={{ height: '100%' }}
              >
                <tab.icon size={14} /> {tab.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
            {activeTab === 'timeline' && (
              <>
                <div style={{ 
                  background: 'var(--bg-card)', 
                  border: '1px solid var(--border)', 
                  borderRadius: 12, 
                  padding: 16, 
                  marginBottom: 24,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  <textarea 
                    className="input-field" 
                    placeholder="Escreva uma nota, registre uma ligação ou e-mail..."
                    style={{ minHeight: 80, border: 'none', background: 'none', padding: 0, fontSize: '0.9rem' }}
                    value={note}
                    onChange={e => setNote(e.target.value)}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="icon-btn" title="Registrar Ligação" onClick={() => handleLogActivity('call', 'Ligação realizada', 'Conversa sobre alinhamento de projeto.')}><Phone size={14} /></button>
                      <button className="icon-btn" title="Registrar E-mail" onClick={() => handleLogActivity('email', 'E-mail enviado', 'Follow-up sobre proposta pendente.')}><Mail size={14} /></button>
                      <button className="icon-btn" title="Agendar Reunião"><Calendar size={14} /></button>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={handleAddNote}>Adicionar Nota</button>
                  </div>
                </div>

                <div className="timeline-list">
                  {activities.length === 0 ? (
                    <div className="empty-state">Sem atividades registradas.</div>
                  ) : activities.map(a => (
                    <div className="timeline-item" key={a.id}>
                      <div className="timeline-icon" style={{ 
                        background: a.type === 'call' ? 'var(--success-dim)' : a.type === 'email' ? 'var(--info-dim)' : 'var(--warning-dim)',
                        color: a.type === 'call' ? 'var(--success)' : a.type === 'email' ? 'var(--info)' : 'var(--warning)'
                      }}>
                        {a.type === 'call' ? <Phone size={14} /> : a.type === 'email' ? <Mail size={14} /> : <MessageSquare size={14} />}
                      </div>
                      <div className="timeline-content">
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <div className="timeline-title">{a.title}</div>
                          <div className="timeline-meta">{new Date(a.createdAt).toLocaleString('pt-BR')}</div>
                        </div>
                        <div className="timeline-desc">{a.description}</div>
                        <div className="timeline-footer">
                          <User size={10} /> {a.author}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'tasks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {contactTasks.length === 0 ? (
                  <div className="empty-state">Nenhuma tarefa pendente.</div>
                ) : contactTasks.map(t => (
                  <div key={t.id} className="card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button className="icon-btn" style={{ borderRadius: '50%', color: 'var(--text-muted)' }}><CheckCircle2 size={18} /></button>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{t.title}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Vence em: {t.due} · {t.priority}</div>
                    </div>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" style={{ border: '1px dashed var(--border)' }}><Plus size={14} /> Adicionar Tarefa</button>
              </div>
            )}

            {activeTab === 'deals' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {contactDeals.length === 0 ? (
                  <div className="empty-state">Nenhum negócio associado.</div>
                ) : contactDeals.map(d => (
                  <div key={d.id} className="card" style={{ padding: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{d.title}</div>
                      <div className="badge badge-info" style={{ fontSize: '0.65rem' }}>{d.tag}</div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 12 }}>Valor: <strong style={{ color: 'var(--accent)' }}>{d.value}</strong> · Dias no estágio: {d.daysIn}</div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill" style={{ width: `${d.probability || 20}%` }} />
                    </div>
                    {d.stageKey === 'proposta' && (
                      <button className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 12, border: '1px solid var(--border)' }} onClick={() => setProposalDeal(d)}>
                        <FileText size={13} /> Gerar Proposta
                      </button>
                    )}
                  </div>


                ))}
                <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}><Plus size={14} /> Novo Negócio</button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Context & Metrics */}
        <div style={{ borderLeft: '1px solid var(--border)', padding: 24, background: 'rgba(255,255,255,0.01)', overflowY: 'auto' }}>
          <div className="drawer-section">
            <div className="drawer-section-title">Saúde do Relacionamento</div>
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--success)' }}>92</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Score de Engajamento</div>
            </div>
            <div className="progress-bar" style={{ height: 8, margin: '12px 0' }}>
              <div className="progress-fill" style={{ width: '92%', background: 'var(--success)' }} />
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              Este contato respondeu a 3 e-mails recentes e participou de 1 reunião na última semana.
            </p>
          </div>

          <div className="drawer-section" style={{ marginTop: 24 }}>
            <div className="drawer-section-title">Negócios Ganhos</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>R$ 145.000</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>LTV (Lifetime Value)</div>
          </div>

          <div className="drawer-section" style={{ marginTop: 24 }}>
            <div className="drawer-section-title">Notas Rápidas</div>
            <div style={{ fontSize: '0.75rem', padding: 12, background: 'var(--warning-dim)', borderLeft: '3px solid var(--warning)', color: 'var(--warning)', borderRadius: 4 }}>
              Prefere reuniões pela manhã. Focar no módulo de automação.
            </div>
          </div>
        </div>

      </div>
      {proposalDeal && <ProposalModal deal={proposalDeal} onClose={() => setProposalDeal(null)} />}
    </div>

  );
}
