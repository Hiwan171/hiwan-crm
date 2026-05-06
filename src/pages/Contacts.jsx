import { useMemo, useState } from 'react';
import {
  ArrowUpDown, Calendar, CheckSquare, Clock, Filter, Mail, Phone, Plus, Star,
  StickyNote, Trash2, TrendingUp, UserRound, Check, ChevronDown, Download, Upload
} from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';

const STATUS_BADGE = {
  Cliente: 'badge-success',
  Prospect: 'badge-accent',
  Lead: 'badge-info',
  Inativo: 'badge-muted',
};

const TAG_BADGE = {
  VIP: 'badge-warning',
  Quente: 'badge-danger',
  Morno: 'badge-accent',
  Novo: 'badge-info',
  Frio: 'badge-muted',
};

const ACTIVITY_META = {
  call: { icon: Phone, color: 'var(--success)', bg: 'var(--success-dim)', label: 'Ligação' },
  email: { icon: Mail, color: 'var(--info)', bg: 'var(--info-dim)', label: 'E-mail' },
  meeting: { icon: Calendar, color: 'var(--accent)', bg: 'var(--accent-dim)', label: 'Reunião' },
  note: { icon: StickyNote, color: 'var(--warning)', bg: 'var(--warning-dim)', label: 'Nota' },
  task: { icon: CheckSquare, color: 'var(--warning)', bg: 'var(--warning-dim)', label: 'Tarefa' },
  deal: { icon: TrendingUp, color: 'var(--accent)', bg: 'var(--accent-dim)', label: 'Negócio' },
  stage: { icon: TrendingUp, color: 'var(--info)', bg: 'var(--info-dim)', label: 'Pipeline' },
  won: { icon: TrendingUp, color: 'var(--success)', bg: 'var(--success-dim)', label: 'Ganho' },
  lost: { icon: TrendingUp, color: 'var(--danger)', bg: 'var(--danger-dim)', label: 'Perdido' },
  new: { icon: UserRound, color: 'var(--accent)', bg: 'var(--accent-dim)', label: 'Novo' },
};

const todayIso = () => new Date().toISOString().split('T')[0];
const getContactActivityCount = (activities, contact) => activities.filter(activity =>
  activity.contactId === contact.id || activity.company === contact.company
).length;

export default function Contacts() {
  const {
    contacts, setContacts, searchQuery, setActiveModal, toggleFavorite, openEditModal,
    showToast, contactActivities, logContactActivity, createFollowUpTask, tasks,
    confirmAction, deleteWithUndo, isBootLoading, setActivePage
  } = useData();

  const [filter, setFilter] = useState('Todos');
  const [tagFilter, setTagFilter] = useState('Todas');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selected, setSelected] = useState(null);
  const [bulkSelected, setBulkSelected] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [page, setPage] = useState(1);
  const pageSize = 6;


  const selectedContact = selected ? contacts.find(contact => contact.id === selected.id) || selected : null;

  const filtered = useMemo(() => contacts.filter(contact => {
    const matchSearch = contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFilter = filter === 'Todos' || contact.status === filter;
    const matchTag = tagFilter === 'Todas' || contact.tag === tagFilter;
    const matchFavorite = !onlyFavorites || contact.favorite;
    return matchSearch && matchFilter && matchTag && matchFavorite;
  }), [contacts, filter, onlyFavorites, searchQuery, tagFilter]);

  const sortedContacts = useMemo(() => {
    const valueForSort = (contact) => {
      if (sortConfig.key === 'interactions') return getContactActivityCount(contactActivities, contact);
      if (sortConfig.key === 'value') return Number(String(contact.value || '').replace(/\D/g, '')) || 0;
      return String(contact[sortConfig.key] || '').toLowerCase();
    };

    return [...filtered].sort((a, b) => {
      const first = valueForSort(a);
      const second = valueForSort(b);
      if (first < second) return sortConfig.direction === 'asc' ? -1 : 1;
      if (first > second) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [contactActivities, filtered, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedContacts.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedContacts = sortedContacts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const selectedTimeline = useMemo(() => {
    if (!selectedContact) return [];
    const taskActivities = tasks
      .filter(task => task.contact === selectedContact.name)
      .map(task => ({
        id: `task-${task.id}`,
        type: task.status === 'Concluída' ? 'task' : 'meeting',
        title: task.title,
        description: `${task.status} · ${task.priority} prioridade · Vence ${task.due || 'sem data'}`,
        author: 'Sistema',
        createdAt: `${task.due || todayIso()}T12:00:00.000Z`,
      }));

    return [
      ...contactActivities.filter(activity =>
        activity.contactId === selectedContact.id || activity.company === selectedContact.company
      ),
      ...taskActivities,
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [contactActivities, selectedContact, tasks]);

  const logForContact = (contact, type, title, description) => {
    logContactActivity({
      contactId: contact.id,
      contactName: contact.name,
      company: contact.company,
      type,
      title,
      description,
    });
  };

  const callContact = (contact) => {
    logForContact(contact, 'call', 'Ligação iniciada', `Ligação para ${contact.phone}.`);
    window.location.assign(`tel:${contact.phone}`);
    showToast(`Ligação registrada para ${contact.name}.`, 'success');
  };

  const emailContact = (contact) => {
    logForContact(contact, 'email', 'E-mail iniciado', `E-mail enviado para ${contact.email}.`);
    window.location.assign(`mailto:${contact.email}`);
    showToast(`E-mail registrado para ${contact.name}.`, 'success');
  };

  const duplicateContact = (contact) => {
    const newContact = {
      ...contact,
      id: Math.max(0, ...contacts.map(item => Number(item.id)).filter(Number.isFinite)) + 1,
      name: `${contact.name} (Cópia)`,
      favorite: false,
    };
    setContacts(prev => [newContact, ...prev]);
    showToast('Contato duplicado com sucesso.', 'success');
  };

  const removeContact = (contact) => {
    confirmAction({
      title: 'Remover contato?',
      message: `${contact.name} sera removido da base. Voce podera desfazer logo apos a exclusao.`,
      confirmLabel: 'Remover',
      danger: true,
      onConfirm: () => {
        deleteWithUndo('contacts', contact, contact.name);
        setSelected(null);
      },
    });
  };

  const requestSort = (key) => {
    setPage(1);
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const saveNote = () => {
    if (!selectedContact || !noteText.trim()) return;
    logForContact(selectedContact, 'note', 'Nota adicionada', noteText.trim());
    setNoteText('');
    showToast('Nota salva na timeline.', 'success');
  };

  const scheduleFollowUp = () => {
    if (!selectedContact) return;
    const task = createFollowUpTask({
      contactName: selectedContact.name,
      company: selectedContact.company,
      title: `Follow-up com ${selectedContact.name}`,
      due: todayIso(),
      priority: selectedContact.tag === 'Quente' || selectedContact.tag === 'VIP' ? 'Alta' : 'Média',
      type: 'call',
    });
    logForContact(selectedContact, 'task', 'Follow-up criado', `${task.title} criado para hoje.`);
    showToast('Follow-up criado na agenda.', 'success');
  };

  const updateStatus = (status) => {
    if (!selectedContact) return;
    setContacts(prev => prev.map(contact => contact.id === selectedContact.id ? { ...contact, status } : contact));
    logForContact(selectedContact, 'stage', 'Status do contato atualizado', `Status alterado para ${status}.`);
    showToast(`Status alterado para ${status}.`, 'success');
  };

  const handleBulkDelete = () => {
    confirmAction({
      title: `Excluir ${bulkSelected.length} contatos?`,
      message: 'Esta ação não pode ser desfeita em massa.',
      confirmLabel: 'Excluir Todos',
      danger: true,
      onConfirm: () => {
        setContacts(prev => prev.filter(c => !bulkSelected.includes(c.id)));
        setBulkSelected([]);
        showToast(`${bulkSelected.length} contatos excluídos.`, 'success');
      }
    });
  };

  const applyPreset = (preset) => {
    if (preset === 'hot') {
      setTagFilter('Quente');
      setFilter('Todos');
    } else if (preset === 'vip') {
      setTagFilter('VIP');
      setFilter('Todos');
    } else if (preset === 'stalled') {
      setFilter('Prospect');
      setTagFilter('Todas');
    }
    setShowAdvancedFilters(true);
    setPage(1);
  };

  const importCSV = () => {
    showToast('Simulando importação de arquivo CSV...', 'info');
    setTimeout(() => showToast('12 novos contatos importados.', 'success'), 1500);
  };


  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contatos</h1>
          <p className="page-subtitle">{filtered.length} exibidos de {contacts.length} contatos · {selectedTimeline.length || 0} interações no contato selecionado</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={importCSV}><Upload size={14} /> Importar</button>
          <button className="btn btn-ghost btn-sm" onClick={() => showToast('Exportando CSV...', 'info')}><Download size={14} /> Exportar</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowAdvancedFilters(show => !show)}><Filter size={14} /> Filtros</button>
          <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('contact')}><Plus size={14} /> Novo Contato</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div className="tabs" style={{ flex: 'none' }}>
          {['Todos', 'Cliente', 'Prospect', 'Lead', 'Inativo'].map(status => (
            <button key={status} className={`tab-btn ${filter === status ? 'active' : ''}`} onClick={() => { setFilter(status); setPage(1); }}>{status}</button>
          ))}
        </div>
        
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>Filtros Salvos:</span>
          <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px', fontSize: '0.7rem' }} onClick={() => applyPreset('hot')}>🔥 Quentes</button>
          <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px', fontSize: '0.7rem' }} onClick={() => applyPreset('stalled')}>⌛ Parados</button>
          <button className="btn btn-ghost btn-sm" style={{ padding: '4px 10px', fontSize: '0.7rem' }} onClick={() => applyPreset('vip')}>👑 VIPs</button>
        </div>
      </div>

      {bulkSelected.length > 0 && (
        <div className="card" style={{ marginBottom: 20, padding: '10px 20px', background: 'var(--accent-dim)', border: '1px solid var(--accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', animation: 'slideIn 0.3s ease' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent)' }}>
            {bulkSelected.length} selecionados
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent)' }} onClick={() => setBulkSelected([])}>Cancelar</button>
            <button className="btn btn-secondary btn-sm" onClick={() => showToast('Atribuir responsável em massa')}>Atribuir Responsável</button>
            <button className="btn btn-danger btn-sm" onClick={handleBulkDelete}>Excluir Selecionados</button>
          </div>
        </div>
      )}


      {showAdvancedFilters && (
        <div className="card" style={{ marginBottom: 20, padding: 14 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <select className="input-field" value={tagFilter} onChange={event => { setTagFilter(event.target.value); setPage(1); }} style={{ width: 180, marginBottom: 0 }}>
              {['Todas', 'VIP', 'Quente', 'Morno', 'Novo', 'Frio'].map(tag => <option key={tag}>{tag}</option>)}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              <input type="checkbox" checked={onlyFavorites} onChange={event => { setOnlyFavorites(event.target.checked); setPage(1); }} />
              Apenas favoritos
            </label>
            <button className="btn btn-ghost btn-sm" onClick={() => { setTagFilter('Todas'); setOnlyFavorites(false); setPage(1); }}>Limpar filtros</button>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}>
                <input 
                  type="checkbox" 
                  checked={bulkSelected.length === paginatedContacts.length && paginatedContacts.length > 0} 
                  onChange={e => {
                    if (e.target.checked) setBulkSelected(paginatedContacts.map(c => c.id));
                    else setBulkSelected([]);
                  }}
                />
              </th>
              {[
                ['name', 'CONTATO'],

                ['company', 'EMPRESA'],
                ['interactions', 'INTERAÇÕES'],
                ['status', 'STATUS'],
                ['tag', 'TAG'],
                ['value', 'VALOR'],
                ['lastContact', 'ÚLTIMO CONTATO'],
              ].map(([key, label]) => (
                <th key={key}>
                  <button
                    className={`table-sort ${sortConfig.key === key ? 'active' : ''}`}
                    onClick={() => requestSort(key)}
                    type="button"
                  >
                    {label}
                    <ArrowUpDown size={12} />
                  </button>
                </th>
              ))}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {isBootLoading && Array.from({ length: pageSize }).map((_, index) => (
              <tr key={`contact-skeleton-${index}`}>
                <td colSpan={8}><div className="skeleton-row" /></td>
              </tr>
            ))}

            {!isBootLoading && sortedContacts.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <div className="empty-state premium-empty">
                    <strong>Nenhum contato encontrado</strong>
                    <span>Ajuste a busca ou limpe os filtros para ver mais resultados.</span>
                  </div>
                </td>
              </tr>
            )}

            {!isBootLoading && paginatedContacts.map(contact => {
              const activityCount = getContactActivityCount(contactActivities, contact);

              return (
                <tr key={contact.id} style={{ cursor: 'pointer', background: bulkSelected.includes(contact.id) ? 'rgba(255,107,43,0.05)' : '' }} onClick={() => setSelected(contact)}>

                  <td onClick={e => e.stopPropagation()}>
                    <input 
                      type="checkbox" 
                      checked={bulkSelected.includes(contact.id)} 
                      onChange={() => {
                        setBulkSelected(prev => prev.includes(contact.id) ? prev.filter(id => id !== contact.id) : [...prev, contact.id]);
                      }}
                    />
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm">{contact.initials}</div>
                      <div>
                        <div 
                          style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--accent)', cursor: 'pointer' }}
                          onClick={(e) => { e.stopPropagation(); setActivePage('contact_profile'); }}
                        >
                          {contact.name}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{contact.email}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ color: 'var(--text-secondary)' }}>{contact.company}</td>
                  <td>
                    <span className="badge badge-muted"><Clock size={10} /> {activityCount}</span>
                  </td>
                  <td><span className={`badge ${STATUS_BADGE[contact.status] || 'badge-muted'}`}>{contact.status}</span></td>
                  <td><span className={`badge ${TAG_BADGE[contact.tag] || 'badge-muted'}`}>{contact.tag}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{contact.value}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{contact.lastContact}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="icon-btn" style={{ width: 28, height: 28 }} title={`Ligar para ${contact.name}`} aria-label={`Ligar para ${contact.name}`} onClick={event => { event.stopPropagation(); callContact(contact); }}>
                        <Phone size={12} />
                      </button>
                      <button className="icon-btn" style={{ width: 28, height: 28 }} title={`Enviar e-mail para ${contact.name}`} aria-label={`Enviar e-mail para ${contact.name}`} onClick={event => { event.stopPropagation(); emailContact(contact); }}>
                        <Mail size={12} />
                      </button>
                      <button
                        className={`icon-btn ${contact.favorite ? 'active' : ''}`}
                        style={{ width: 28, height: 28, color: contact.favorite ? 'var(--warning)' : 'inherit' }}
                        title={contact.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                        aria-label={contact.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                        onClick={event => { event.stopPropagation(); toggleFavorite('contacts', contact.id); }}
                      >
                        <Star size={12} fill={contact.favorite ? 'var(--warning)' : 'none'} />
                      </button>
                      <ActionMenu
                        onAction={(action) => {
                          if (action === 'delete') {
                            removeContact(contact);
                          } else if (action === 'edit') {
                            openEditModal('contact', contact);
                          } else if (action === 'view' || action === 'history') {
                            setSelected(contact);
                          } else if (action === 'duplicate') {
                            duplicateContact(contact);
                          } else {
                            showToast(`Ação "${action}" executada.`);
                          }
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sortedContacts.length > 0 && (
        <div className="table-footer">
          <span>
            Mostrando {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, sortedContacts.length)} de {sortedContacts.length}
          </span>
          <div className="pagination-controls">
            <button className="btn btn-ghost btn-sm" disabled={currentPage === 1} onClick={() => setPage(current => Math.max(1, current - 1))}>
              Anterior
            </button>
            <span>{currentPage} / {totalPages}</span>
            <button className="btn btn-ghost btn-sm" disabled={currentPage === totalPages} onClick={() => setPage(current => Math.min(totalPages, current + 1))}>
              Proxima
            </button>
          </div>
        </div>
      )}

      {selectedContact && (
        <div className="contact-drawer">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Timeline do Contato</h2>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>Histórico comercial completo</p>
            </div>
            <button className="icon-btn" onClick={() => setSelected(null)} title="Fechar perfil" aria-label="Fechar perfil">×</button>
          </div>

          <div className="contact-profile-hero">
            <div className="avatar avatar-lg">{selectedContact.initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '1rem' }}>{selectedContact.name}</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{selectedContact.company}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                <span className={`badge ${STATUS_BADGE[selectedContact.status] || 'badge-muted'}`}>{selectedContact.status}</span>
                <span className={`badge ${TAG_BADGE[selectedContact.tag] || 'badge-muted'}`}>{selectedContact.tag}</span>
              </div>
            </div>
          </div>

          <div className="contact-score-grid">
            <div><span>Valor</span><strong>{selectedContact.value}</strong></div>
            <div><span>Interações</span><strong>{selectedTimeline.length}</strong></div>
            <div><span>Último contato</span><strong>{selectedContact.lastContact}</strong></div>
          </div>

          <div className="drawer-section-title">Ações rápidas</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
            <button className="btn btn-primary btn-sm" onClick={() => callContact(selectedContact)}><Phone size={13} /> Ligar</button>
            <button className="btn btn-secondary btn-sm" onClick={() => emailContact(selectedContact)}><Mail size={13} /> E-mail</button>
            <button className="btn btn-secondary btn-sm" onClick={scheduleFollowUp}><Calendar size={13} /> Follow-up hoje</button>
            <button className="btn btn-secondary btn-sm" onClick={() => openEditModal('contact', selectedContact)}><UserRound size={13} /> Editar perfil</button>
          </div>

          <div className="input-group">
            <label className="input-label">Nota rápida</label>
            <textarea
              className="input-field"
              value={noteText}
              onChange={event => setNoteText(event.target.value)}
              placeholder="Registre contexto, objeção, interesse ou próximo passo..."
              style={{ minHeight: 90, resize: 'none' }}
            />
          </div>
          <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginBottom: 18 }} onClick={saveNote}>Salvar nota na timeline</button>

          <div className="drawer-section-title">Qualificação</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 18 }}>
            {['Lead', 'Prospect', 'Cliente'].map(status => (
              <button key={status} className={`btn btn-sm ${selectedContact.status === status ? 'btn-primary' : 'btn-ghost'}`} onClick={() => updateStatus(status)}>
                {status}
              </button>
            ))}
          </div>

          <div className="divider" />
          <div className="drawer-section-title">Linha do tempo</div>
          <div className="timeline-list">
            {selectedTimeline.length === 0 ? (
              <div className="empty-state">Sem atividades ainda. Registre uma nota ou um follow-up para começar.</div>
            ) : selectedTimeline.map(activity => {
              const meta = ACTIVITY_META[activity.type] || ACTIVITY_META.note;
              const Icon = meta.icon;
              return (
                <div className="timeline-item" key={activity.id}>
                  <div className="timeline-icon" style={{ color: meta.color, background: meta.bg }}><Icon size={14} /></div>
                  <div>
                    <div className="timeline-title">{activity.title}</div>
                    <div className="timeline-desc">{activity.description}</div>
                    <div className="timeline-meta">{meta.label} · {activity.author} · {new Date(activity.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="divider" />
          <button className="btn btn-ghost" style={{ width: '100%', color: 'var(--danger)' }} onClick={() => removeContact(selectedContact)}><Trash2 size={13} /> Remover contato</button>
        </div>
      )}
    </div>
  );
}
