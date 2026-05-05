import React from 'react';
import { ArrowLeft, Building2, Users, Briefcase, TrendingUp, Globe, MapPin, Mail, Phone, Calendar, Star, FileText, Plus } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function CompanyProfile({ onBack }) {
  const { viewingItem: company } = useData();

  if (!company) return null;

  return (
    <div className="page-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="icon-btn" onClick={onBack} title="Voltar">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">{company.name}</h1>
            <p className="page-subtitle">Perfil Detalhado da Organização</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm"><Star size={14} /> Favoritar</button>
          <button className="btn btn-primary btn-sm"><Plus size={14} /> Novo Negócio</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Main Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          {/* Company Specs Grid */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Building2 size={18} color="var(--accent)" /> Características da Empresa
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
              {[
                { label: 'Setor de Atuação', value: company.sector || 'Tecnologia', icon: Briefcase, color: '#3B82F6' },
                { label: 'Tamanho da Empresa', value: company.size || 'Médio', icon: Users, color: '#8B5CF6' },
                { label: 'Receita Estimada', value: company.revenue || 'R$ 0', icon: TrendingUp, color: '#22C55E' },
                { label: 'Website', value: 'www.hiwancrm.com', icon: Globe, color: '#FF6B2B' },
                { label: 'Sede Principal', value: 'Belo Horizonte, MG', icon: MapPin, color: '#EF4444' },
                { label: 'Fundação', value: 'Há 5 anos', icon: Calendar, color: '#F59E0B' },
              ].map((spec, i) => (
                <div key={i} style={{ padding: '16px', background: 'var(--bg-secondary)', borderRadius: 12, border: '1px solid var(--border)' }}>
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

            <div style={{ marginTop: 24, padding: 20, background: 'rgba(255,107,43,0.05)', borderRadius: 12, border: '1px dashed rgba(255,107,43,0.2)' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 10 }}>Descrição do Negócio</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                A {company.name} é um dos principais players no setor de {company.sector || 'Tecnologia'}. Com um foco estratégico em inovação e crescimento sustentável, a empresa tem demonstrado forte tração no mercado regional de Minas Gerais. Atualmente, possui {company.contacts} contatos ativos e {company.deals} negócios em andamento no nosso pipeline.
              </p>
            </div>
          </div>

          {/* Timeline / Activities (Mock) */}
          <div className="card">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Histórico de Atividades</h3>
            {[
              { type: 'Negócio', text: 'Novo negócio criado: "Upgrade Infraestrutura"', time: 'Há 2 horas', user: 'Ana R.' },
              { type: 'Chamada', text: 'Ligação de acompanhamento realizada', time: 'Ontem', user: 'Pedro A.' },
              { type: 'E-mail', text: 'Proposta comercial enviada para o CTO', time: 'Há 3 dias', user: 'João H.' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: 6 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.text}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.time}</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Por {item.user} · <span style={{ color: 'var(--accent)' }}>{item.type}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
            <div className="avatar avatar-lg" style={{ width: 80, height: 80, fontSize: '1.5rem', margin: '0 auto 16px' }}>{company.initials}</div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 4 }}>{company.name}</h2>
            <span className="badge badge-success" style={{ padding: '4px 12px' }}>{company.status}</span>
            
            <div className="divider" style={{ margin: '24px 0' }} />
            
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Mail size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem' }}>contato@{company.name.toLowerCase().replace(/\s/g, '')}.com</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Phone size={16} color="var(--text-muted)" />
                <span style={{ fontSize: '0.82rem' }}>(31) 3344-5566</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>Notas Rápidas</h3>
            <textarea 
              className="input-field" 
              placeholder="Adicione uma nota sobre esta empresa..."
              style={{ minHeight: 120, fontSize: '0.82rem', resize: 'none' }}
            />
            <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 12 }}>Salvar Nota</button>
          </div>
        </div>
      </div>
    </div>
  );
}
