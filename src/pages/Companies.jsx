import React, { useState } from 'react';
import { Search, Plus, Building2, Users, Briefcase, TrendingUp, Edit, User, Copy, Trash2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';


const STATUS_BADGE = { 'Ativo': 'badge-success', 'Prospect': 'badge-accent', 'Inativo': 'badge-muted' };
const SECTOR_COLORS = ['#FF6B2B','#3B82F6','#22C55E','#F59E0B','#8B5CF6','#EC4899'];

export default function Companies() {
  const { companies, setCompanies, searchQuery, setActiveModal, openEditModal, deleteItem, setViewingItem, setActivePage, user: currentUser } = useData();





  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Empresas</h1>
          <p className="page-subtitle">{companies.length} empresas cadastradas</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('company')}><Plus size={14} /> Nova Empresa</button>
        </div>

      </div>


      {/* Stats strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          ['Total Empresas', companies.length, Building2, '#FF6B2B'],
          ['Empresas Ativas', companies.filter(c => c.status === 'Ativo').length, TrendingUp, '#22C55E'],
          ['Total Contatos', companies.reduce((s, c) => s + c.contacts, 0), Users, '#3B82F6'],
          ['Deals Ativos', companies.reduce((s, c) => s + c.deals, 0), Briefcase, '#F59E0B'],
        ].map(([label, value, Icon, color]) => (
          <div key={label} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 8, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={color} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{value}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {filtered.map((company, i) => (
          <div key={company.id} className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: `${SECTOR_COLORS[i % SECTOR_COLORS.length]}20`, border: `1px solid ${SECTOR_COLORS[i % SECTOR_COLORS.length]}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color: SECTOR_COLORS[i % SECTOR_COLORS.length] }}>
                  {company.initials}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{company.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{company.sector}</div>
                </div>
              </div>
              <span className={`badge ${STATUS_BADGE[company.status] || 'badge-muted'}`}>{company.status}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
              {[
                ['Contatos', company.contacts, '#3B82F6'],
                ['Deals', company.deals, '#8B5CF6'],
                ['Porte', company.size, '#F59E0B'],
              ].map(([label, value, color]) => (
                <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color }}>{value}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Receita Total</div>
                <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{company.revenue}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                  onClick={() => {
                    setViewingItem(company);
                    setActivePage('company_profile');
                  }}
                >
                  Ver Perfil
                </button>


                <ActionMenu 
                  options={[
                    { label: 'Editar', icon: Edit, action: 'edit' },
                    { label: 'Ver Perfil', icon: User, action: 'view' },
                    { label: 'Duplicar', icon: Copy, action: 'duplicate' },
                    { label: 'Excluir', icon: Trash2, action: 'delete', danger: true, hidden: currentUser.role === 'Vendedor' },
                  ].filter(o => !o.hidden)}
                  onAction={(a) => {

                  if (a === 'delete') {
                    if (window.confirm(`Excluir a empresa ${company.name}?`)) deleteItem('companies', company.id);
                  } else if (a === 'edit') {
                    openEditModal('company', company);
                  } else if (a === 'view' || a === 'history') {
                    setViewingItem(company);
                    setActivePage('company_profile');
                  } else if (a === 'duplicate') {
                    const newCompany = { ...company, id: companies.length + 1, name: `${company.name} (Cópia)` };
                    setCompanies([newCompany, ...companies]);
                  }

                }} />

              </div>


            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
