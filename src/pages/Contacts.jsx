import React, { useState } from 'react';
import { Search, Plus, Filter, Phone, Mail, MoreHorizontal, Star, Edit, Trash2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';


const STATUS_BADGE = {
  'Cliente': 'badge-success',
  'Prospect': 'badge-accent',
  'Lead': 'badge-info',
  'Inativo': 'badge-muted',
};
const TAG_BADGE = {
  'VIP': 'badge-warning',
  'Quente': 'badge-danger',
  'Morno': 'badge-accent',
  'Novo': 'badge-info',
  'Frio': 'badge-muted',
};

export default function Contacts() {
  const { contacts, searchQuery, setActiveModal, toggleFavorite, openEditModal, deleteItem } = useData();


  const [filter, setFilter] = useState('Todos');
  const [selected, setSelected] = useState(null);

  const filtered = contacts.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFilter = filter === 'Todos' || c.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contatos</h1>
          <p className="page-subtitle">{contacts.length} contatos cadastrados</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => alert('Filtros avançados em breve!')}><Filter size={14} /> Filtros</button>
          <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('contact')}><Plus size={14} /> Novo Contato</button>
        </div>

      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="tabs" style={{ flex: 'none' }}>
          {['Todos', 'Cliente', 'Prospect', 'Lead', 'Inativo'].map(f => (
            <button key={f} className={`tab-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>CONTATO</th>
              <th>EMPRESA</th>
              <th>CONTATO</th>
              <th>STATUS</th>
              <th>TAG</th>
              <th>VALOR</th>
              <th>ÚLTIMO CONTATO</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(c)}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="avatar avatar-sm">{c.initials}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.name}</div>
                    </div>
                  </div>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>{c.company}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={e => e.stopPropagation()}>
                      <Phone size={12} />
                    </button>
                    <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={e => e.stopPropagation()}>
                      <Mail size={12} />
                    </button>
                  </div>
                </td>
                <td><span className={`badge ${STATUS_BADGE[c.status] || 'badge-muted'}`}>{c.status}</span></td>
                <td><span className={`badge ${TAG_BADGE[c.tag] || 'badge-muted'}`}>{c.tag}</span></td>
                <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{c.value}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{c.lastContact}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button 
                      className={`icon-btn ${c.favorite ? 'active' : ''}`} 
                      style={{ width: 28, height: 28, color: c.favorite ? 'var(--warning)' : 'inherit' }} 
                      onClick={e => { e.stopPropagation(); toggleFavorite('contacts', c.id); }}
                    >
                      <Star size={12} fill={c.favorite ? 'var(--warning)' : 'none'} />
                    </button>
                    <ActionMenu 
                      onAction={(action) => {
                        if (action === 'delete') {
                          if (window.confirm(`Excluir o contato ${c.name}?`)) {
                            deleteItem('contacts', c.id);
                          }
                        } else if (action === 'edit') {
                          openEditModal('contact', c);
                        } else {
                          alert(`Ação "${action}" em desenvolvimento.`);
                        }
                      }}
                    />


                  </div>
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Contact Detail Drawer */}
      {selected && (
        <div style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: 360, background: 'var(--bg-card)', borderLeft: '1px solid var(--border)', zIndex: 200, padding: 24, overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Perfil do Contato</h2>
            <button className="icon-btn" onClick={() => setSelected(null)}>✕</button>
          </div>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div className="avatar avatar-lg" style={{ margin: '0 auto 12px' }}>{selected.initials}</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{selected.name}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{selected.company}</div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
              <span className={`badge ${STATUS_BADGE[selected.status] || 'badge-muted'}`}>{selected.status}</span>
              <span className={`badge ${TAG_BADGE[selected.tag] || 'badge-muted'}`}>{selected.tag}</span>
            </div>
          </div>
          <div className="divider" />
          {[['E-mail', selected.email], ['Telefone', selected.phone], ['Valor', selected.value], ['Último contato', selected.lastContact]].map(([l, v]) => (
            <div key={l} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 3 }}>{l}</div>
              <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{v}</div>
            </div>
          ))}
          <div className="divider" />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary" style={{ flex: 1, fontSize: '0.78rem' }}><Phone size={13} /> Ligar</button>
            <button className="btn btn-secondary" style={{ flex: 1, fontSize: '0.78rem' }}><Mail size={13} /> E-mail</button>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button className="btn btn-ghost" style={{ flex: 1, fontSize: '0.78rem' }}><Edit size={13} /> Editar</button>
            <button className="btn btn-ghost" style={{ flex: 1, fontSize: '0.78rem', color: 'var(--danger)' }}><Trash2 size={13} /> Remover</button>
          </div>
        </div>
      )}
    </div>
  );
}
