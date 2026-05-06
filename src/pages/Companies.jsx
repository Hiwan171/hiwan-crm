import { Building2, Users, Briefcase, TrendingUp, Edit, User } from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';

const STATUS_BADGE = { Ativo: 'badge-success', Prospect: 'badge-accent', Inativo: 'badge-muted' };
const SECTOR_COLORS = ['#FF6B2B', '#3B82F6', '#22C55E', '#F59E0B', '#8B5CF6', '#EC4899'];

export default function Companies() {
  const {
    companies, searchQuery, openEditModal, setViewingItem, setActivePage, isBootLoading,
  } = useData();

  const filtered = companies.filter(company => {
    const searchable = `${company.name || ''} ${company.sector || ''} ${company.city || ''} ${company.state || ''}`;
    return searchable.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Empresas</h1>
          <p className="page-subtitle">{companies.length} clientes fechados no pipeline</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setActivePage('pipeline')}>
          <Briefcase size={14} /> Ver Pipeline
        </button>
      </div>

      <div className="summary-grid">
        {[
          ['Clientes Fechados', companies.length, Building2, '#FF6B2B'],
          ['Empresas Ativas', companies.filter(company => company.status === 'Ativo').length, TrendingUp, '#22C55E'],
          ['Contatos Vinculados', companies.reduce((sum, company) => sum + Number(company.contacts || 0), 0), Users, '#3B82F6'],
          ['Deals Fechados', companies.reduce((sum, company) => sum + Number(company.deals || 0), 0), Briefcase, '#F59E0B'],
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

      <div className="companies-grid">
        {isBootLoading && Array.from({ length: 6 }).map((_, index) => (
          <div className="skeleton-card" key={`company-skeleton-${index}`} />
        ))}

        {!isBootLoading && filtered.length === 0 && (
          <div className="empty-state premium-empty" style={{ gridColumn: '1 / -1' }}>
            <strong>Nenhuma empresa fechada</strong>
            <span>Mova um negócio para Fechado no pipeline para ele aparecer aqui.</span>
          </div>
        )}

        {!isBootLoading && filtered.map((company, index) => (
          <div key={company.id} className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: `${SECTOR_COLORS[index % SECTOR_COLORS.length]}20`, border: `1px solid ${SECTOR_COLORS[index % SECTOR_COLORS.length]}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', color: SECTOR_COLORS[index % SECTOR_COLORS.length] }}>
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
                ['Fechados', company.deals, '#8B5CF6'],
                ['Porte', company.size, '#F59E0B'],
              ].map(([label, value, color]) => (
                <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color }}>{value}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 6, marginBottom: 16, color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
              <div>Último negócio: <strong style={{ color: 'var(--text-primary)' }}>{company.lastDealTitle}</strong></div>
              <div>Local: <strong style={{ color: 'var(--text-primary)' }}>{company.location || 'Não informado'}</strong></div>
              <div>Responsável: <strong style={{ color: 'var(--text-primary)' }}>{company.owner || 'Não informado'}</strong></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Receita Fechada</div>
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
                    { label: 'Editar dados', icon: Edit, action: 'edit' },
                    { label: 'Ver Perfil', icon: User, action: 'view' },
                  ]}
                  onAction={(action) => {
                    if (action === 'edit') {
                      openEditModal('company', company);
                    } else {
                      setViewingItem(company);
                      setActivePage('company_profile');
                    }
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
