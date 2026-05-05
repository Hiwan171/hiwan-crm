import React, { useState } from 'react';
import { X, User, Mail, Phone, Building2, Tag, Calendar, Briefcase, Shield, Plus, Zap } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal-box">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 className="modal-title" style={{ margin: 0 }}>{title}</h2>
          <button className="icon-btn" onClick={onClose}><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function NewLeadModal({ type, onClose }) {
  const { addContact, setCompanies, setTasks, setUsers, automationRules, setAutomationRules, editingItem, setEditingItem, updateItem } = useData();



  
  const initialForm = {
    lead: { name: '', email: '', phone: '', company: '', tag: 'Novo', status: 'Lead', value: 'R$ 0' },
    contact: { name: '', email: '', phone: '', company: '', tag: 'Novo', status: 'Lead', value: 'R$ 0' },
    company: { name: '', sector: 'Tecnologia', size: 'Médio', revenue: 'R$ 0' },
    task: { title: '', contact: '', due: '', priority: 'Média', type: 'task' },
    user: { name: '', email: '', role: 'Vendedor', status: 'Ativo' },
    automation: { stage: 'Lead', days: 1, action: '', desc: '' }
  };



  const [form, setForm] = useState(editingItem || initialForm[type] || initialForm.lead);
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleClose = () => {
    setEditingItem(null);
    onClose();
  };

  const handleSubmit = () => {
    if (editingItem) {
      const typeMap = {
        lead: 'contacts',
        contact: 'contacts',
        company: 'companies',
        task: 'tasks',
        user: 'users',
        automation: 'automationRules'
      };
      updateItem(typeMap[type], form);
    } else {



      if (type === 'lead' || type === 'contact') {
        if (!form.name || !form.company) return;
        addContact(form);
      } else if (type === 'company') {
        if (!form.name) return;
        setCompanies(prev => [{
          id: prev.length + 1,
          ...form,
          initials: form.name.substring(0, 2).toUpperCase(),
          contacts: 0,
          deals: 0,
          status: 'Prospect'
        }, ...prev]);
      } else if (type === 'task') {
        if (!form.title) return;
        setTasks(prev => [{
          id: prev.length + 1,
          ...form,
          status: 'Pendente'
        }, ...prev]);
      } else if (type === 'automation') {
        if (!form.action) return;
        setAutomationRules(prev => [...prev, { ...form, id: prev.length + 1 }]);
      }
    }

    handleClose();
  };


  const titles = {
    lead: editingItem ? 'Editar Lead' : 'Novo Lead',
    contact: editingItem ? 'Editar Contato' : 'Novo Contato',
    company: editingItem ? 'Editar Empresa' : 'Nova Empresa',
    task: editingItem ? 'Editar Tarefa' : 'Nova Tarefa',
    user: editingItem ? 'Editar Usuário' : 'Convidar Usuário',
    automation: editingItem ? 'Editar Regra' : 'Nova Regra de Alerta'
  };



  return (
    <Modal title={titles[type]} onClose={handleClose}>

      {(type === 'lead' || type === 'contact') && (
        <>
          <div className="input-group">
            <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Nome Completo</label>
            <input className="input-field" placeholder="Ex: João Silva" value={form.name} onChange={set('name')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Mail size={12} style={{ display: 'inline', marginRight: 4 }} />E-mail</label>
            <input className="input-field" type="email" placeholder="joao@empresa.com" value={form.email} onChange={set('email')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label"><Phone size={12} style={{ display: 'inline', marginRight: 4 }} />Telefone</label>
              <input className="input-field" placeholder="(11) 99999-0000" value={form.phone} onChange={set('phone')} />
            </div>
            <div className="input-group">
              <label className="input-label"><Tag size={12} style={{ display: 'inline', marginRight: 4 }} />Classificação</label>
              <select className="input-field" value={form.tag} onChange={set('tag')}>
                <option>Novo</option><option>Quente</option><option>Morno</option><option>Frio</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label"><Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />Empresa</label>
            <input className="input-field" placeholder="Nome da empresa" value={form.company} onChange={set('company')} />
          </div>
        </>
      )}

      {type === 'company' && (
        <>
          <div className="input-group">
            <label className="input-label"><Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />Nome da Empresa</label>
            <input className="input-field" placeholder="Ex: Tech Solutions" value={form.name} onChange={set('name')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Briefcase size={12} style={{ display: 'inline', marginRight: 4 }} />Setor</label>
            <input className="input-field" placeholder="Ex: Tecnologia" value={form.sector} onChange={set('sector')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Tamanho</label>
              <select className="input-field" value={form.size} onChange={set('size')}>
                <option>Pequeno</option><option>Médio</option><option>Grande</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Receita</label>
              <input className="input-field" placeholder="R$ 0" value={form.revenue} onChange={set('revenue')} />
            </div>
          </div>
        </>
      )}

      {type === 'task' && (
        <>
          <div className="input-group">
            <label className="input-label"><Tag size={12} style={{ display: 'inline', marginRight: 4 }} />Título da Tarefa</label>
            <input className="input-field" placeholder="Ex: Enviar proposta" value={form.title} onChange={set('title')} />
          </div>
          <div className="input-group">
            <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Relacionado a (Contato/Empresa)</label>
            <input className="input-field" placeholder="Ex: João Silva" value={form.contact} onChange={set('contact')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label"><Calendar size={12} style={{ display: 'inline', marginRight: 4 }} />Vencimento</label>
              <input className="input-field" type="date" value={form.due} onChange={set('due')} />
            </div>
            <div className="input-group">
              <label className="input-label">Prioridade</label>
              <select className="input-field" value={form.priority} onChange={set('priority')}>
                <option>Baixa</option><option>Média</option><option>Alta</option>
              </select>
            </div>
          </div>
        </>
      )}

      {type === 'user' && (
        <>
          <div className="input-group">
            <label className="input-label"><User size={12} style={{ display: 'inline', marginRight: 4 }} />Nome Completo</label>
            <input className="input-field" placeholder="Ex: Ana Souza" value={form.name} onChange={set('name')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Mail size={12} style={{ display: 'inline', marginRight: 4 }} />E-mail Corporativo</label>
            <input className="input-field" type="email" placeholder="ana@hiwan.com" value={form.email} onChange={set('email')} />
          </div>
          <div className="input-group">
            <label className="input-label"><Shield size={12} style={{ display: 'inline', marginRight: 4 }} />Cargo / Acesso</label>
            <select className="input-field" value={form.role} onChange={set('role')}>
              <option value="Administrador">Administrador</option>
              <option value="Gestor">Gestor</option>
              <option value="Vendedor">Vendedor</option>
            </select>
          </div>
          <div className="input-group">
            <label className="input-label"><Plus size={12} style={{ display: 'inline', marginRight: 4 }} />URL da Foto de Perfil</label>
            <input className="input-field" placeholder="https://..." value={form.avatar || ''} onChange={set('avatar')} />
          </div>
        </>
      )}

      {type === 'automation' && (
        <>
          <div className="input-group">
            <label className="input-label"><Zap size={12} style={{ display: 'inline', marginRight: 4 }} />Ação do Alerta</label>
            <input className="input-field" placeholder="Ex: Ligar para prospect" value={form.action} onChange={set('action')} />
          </div>
          <div className="input-group">
            <label className="input-label">Descrição Curta</label>
            <input className="input-field" placeholder="Ex: Tentar contato após 48h parado" value={form.desc} onChange={set('desc')} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="input-group">
              <label className="input-label">Etapa do Pipeline</label>
              <select className="input-field" value={form.stage} onChange={set('stage')}>
                <option>Lead</option>
                <option>Qualificação</option>
                <option>Proposta</option>
                <option>Negociação</option>
                <option>Fechamento</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Dias de Inatividade</label>
              <input className="input-field" type="number" min="1" value={form.days} onChange={set('days')} />
            </div>
          </div>
        </>
      )}


      <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
        <button className="btn btn-ghost" style={{ flex: 1 }} onClick={handleClose}>Cancelar</button>
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmit}>
          {editingItem ? 'Salvar Alterações' : 'Salvar'}
        </button>
      </div>

    </Modal>
  );
}
