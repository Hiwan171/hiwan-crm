import { useMemo, useState } from 'react';
import {
  ArrowLeft, Building2, Users, Briefcase, TrendingUp, Globe, MapPin,
  Mail, Phone, Calendar, Star, Plus, Compass, UserRound
} from 'lucide-react';
import { useData } from '../context/DataContext';

const formatDate = (value) => {
  if (!value) return 'Não informado';
  return new Date(value).toLocaleDateString('pt-BR');
};

export default function CompanyProfile({ onBack }) {
  const {
    viewingItem, companies, updateItem, toggleFavorite, setActiveModal, showToast,
    contactActivities,
  } = useData();
  const company = companies.find(item => item.id === viewingItem?.id || item.name === viewingItem?.name) || viewingItem;
  const [note, setNote] = useState(company?.note || '');

  const companyActivities = useMemo(() => {
    if (!company) return [];

    const closedDealActivities = (company.closedDeals || []).map(deal => ({
      id: `deal-${deal.id}`,
      title: deal.title,
      description: `${deal.value || 'R$ 0'} · ${deal.owner || 'Responsável não informado'} · ${deal.source || 'Origem não informada'}`,
      type: 'Fechado',
      createdAt: deal.stageUpdatedAt,
    }));

    const timelineActivities = contactActivities
      .filter(activity => activity.company === company.name)
      .map(activity => ({
        id: `activity-${activity.id}`,
        title: activity.title,
        description: activity.description,
        type: activity.type,
        createdAt: activity.createdAt,
      }));

    return [...closedDealActivities, ...timelineActivities]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 8);
  }, [company, contactActivities]);

  if (!company) return null;

  const handleSaveNote = () => {
    updateItem('companies', { ...company, note });
    showToast('Nota da empresa salva.', 'success');
  };

  const specs = [
    { label: 'Setor', value: company.sector || 'Não informado', icon: Briefcase, color: '#3B82F6' },
    { label: 'Porte', value: company.size || 'Não informado', icon: Users, color: '#8B5CF6' },
    { label: 'Receita Fechada', value: company.revenue || 'R$ 0', icon: TrendingUp, color: '#22C55E' },
    { label: 'Website', value: company.website || 'Não informado', icon: Globe, color: '#FF6B2B' },
    { label: 'Local', value: company.location || 'Não informado', icon: MapPin, color: '#EF4444' },
    { label: 'Último Fechamento', value: formatDate(company.lastClosedAt), icon: Calendar, color: '#F59E0B' },
  ];

  return (
    <div className="page-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="icon-btn" onClick={onBack} title="Voltar">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">{company.name}</h1>
            <p className="page-subtitle">{company.deals} negócios fechados · {company.revenue}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => toggleFavorite('companies', company.id)}>
            <Star size={14} fill={company.favorite ? 'var(--warning)' : 'none'} /> {company.favorite ? 'Favorita' : 'Favoritar'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setActiveModal('deal')}><Plus size={14} /> Novo Negócio</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Building2 size={18} color="var(--accent)" /> Dados do Cliente
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {specs.map((spec) => (
                <div key={spec.label} style={{ padding: 16, background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: `${spec.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <spec.icon size={16} color={spec.color} />
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>{spec.label}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{spec.value}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div style={{ padding: 16, background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Endereço</div>
                <strong style={{ fontSize: '0.88rem' }}>{company.address || 'Não informado'}</strong>
              </div>
              <div style={{ padding: 16, background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Origem principal</div>
                <strong style={{ fontSize: '0.88rem' }}>{company.source || 'Não informada'}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Negócios Fechados</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(company.closedDeals || []).map(deal => (
                <div key={deal.id} style={{ padding: 14, background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{deal.title}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 4 }}>
                        {deal.owner || 'Responsável não informado'} · {deal.source || 'Origem não informada'} · {formatDate(deal.stageUpdatedAt)}
                      </div>
                    </div>
                    <strong style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>{deal.value}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Histórico</h3>
            {companyActivities.length === 0 ? (
              <div className="empty-state">Nenhuma atividade registrada para esta empresa.</div>
            ) : companyActivities.map((activity, index) => (
              <div key={activity.id} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: index < companyActivities.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: 6 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, gap: 12 }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{activity.title}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatDate(activity.createdAt)}</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{activity.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
            <div className="avatar avatar-lg" style={{ width: 80, height: 80, fontSize: '1.5rem', margin: '0 auto 16px' }}>{company.initials}</div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 4 }}>{company.name}</h2>
            <span className="badge badge-success" style={{ padding: '4px 12px' }}>{company.status}</span>

            <div className="divider" style={{ margin: '24px 0' }} />

            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <UserRound size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem' }}>{company.contact || company.owner || 'Não informado'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Mail size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem' }}>{company.email || 'Não informado'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Phone size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem' }}>{company.phone || 'Não informado'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Compass size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem' }}>{company.source || 'Não informada'}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>Notas Rápidas</h3>
            <textarea
              className="input-field"
              placeholder="Adicione uma nota sobre esta empresa..."
              value={note}
              onChange={event => setNote(event.target.value)}
              style={{ minHeight: 120, fontSize: '0.82rem', resize: 'none' }}
            />
            <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={handleSaveNote}>Salvar Nota</button>
          </div>
        </div>
      </div>
    </div>
  );
}
