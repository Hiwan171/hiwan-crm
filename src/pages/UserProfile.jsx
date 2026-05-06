import { useState } from 'react';
import { ArrowLeft, User, Mail, Shield, Zap, Calendar, MapPin, Phone, History, CheckCircle2, Clock } from 'lucide-react';
import { useData } from '../context/DataContext';

export default function UserProfile({ onBack }) {
  const { viewingItem: user, openEditModal, updateItem, showToast } = useData();
  const [showAllLogs, setShowAllLogs] = useState(false);

  if (!user) return null;

  const logs = [
    { action: 'Concluiu tarefa', target: 'Enviar contrato - TechFlow Inc', time: 'Há 10 min', icon: CheckCircle2, color: 'var(--success)' },
    { action: 'Criou novo Lead', target: 'Roberto Silva - Apex Corp', time: 'Há 2 horas', icon: Zap, color: 'var(--accent)' },
    { action: 'Atualizou pipeline', target: 'Mover deal para Negociação', time: 'Há 5 horas', icon: Clock, color: 'var(--warning)' },
    { action: 'Realizou login', target: 'Acesso via Desktop (Belo Horizonte)', time: 'Hoje, 08:30', icon: User, color: 'var(--text-muted)' },
    { action: 'Exportou relatório', target: 'Relatórios & Analytics', time: 'Ontem, 17:10', icon: History, color: 'var(--info)' },
    { action: 'Atualizou contato', target: 'Ana Rodrigues - TechFlow Inc', time: 'Ontem, 11:22', icon: CheckCircle2, color: 'var(--success)' },
  ];

  return (
    <div className="page-content" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      <div className="page-header" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="icon-btn" onClick={onBack} title="Voltar">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="page-title">{user.name}</h1>
            <p className="page-subtitle">{user.role} na Hiwan CRM</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => { window.location.assign(`mailto:${user.email}`); }}><Mail size={14} /> Enviar Mensagem</button>
          <button className="btn btn-primary btn-sm" onClick={() => openEditModal('user', user)}><Shield size={14} /> Gerenciar Permissões</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20 }}>
        {/* Sidebar Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
            <div className="avatar avatar-lg" style={{ width: 100, height: 100, fontSize: '2rem', margin: '0 auto 20px', border: '3px solid var(--accent)', overflow: 'hidden' }}>
              {user.avatar ? <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 4 }}>{user.name}</h2>
            <span className={`badge ${user.role === 'Administrador' ? 'badge-success' : 'badge-accent'}`} style={{ padding: '4px 12px', fontSize: '0.7rem' }}>
              {user.role}
            </span>
            
            <div className="divider" style={{ margin: '24px 0' }} />
            
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 18 }}>
              {[
                { icon: Mail, text: user.email },
                { icon: Phone, text: '(31) 98877-6655' },
                { icon: MapPin, text: 'Belo Horizonte, MG' },
                { icon: Calendar, text: 'Membro desde Jan 2024' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <item.icon size={16} color="var(--text-muted)" />
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={16} color="var(--warning)" /> Performance (Mês)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
                  <span>Meta de Vendas</span>
                  <span style={{ fontWeight: 700 }}>85%</span>
                </div>
                <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ width: '85%', height: '100%', background: 'var(--accent)' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
                <div style={{ padding: 12, background: 'var(--bg-secondary)', borderRadius: 8, textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--success)' }}>12</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Leads Ganhos</div>
                </div>
                <div style={{ padding: 12, background: 'var(--bg-secondary)', borderRadius: 8, textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--accent)' }}>R$ 45k</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Faturamento</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          <div className="card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
              <History size={20} color="var(--accent)" /> Histórico Recente de Ações
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {(showAllLogs ? logs : logs.slice(0, 4)).map((log, i) => (
                <div key={i} style={{ 
                  display: 'flex', 
                  gap: 16, 
                  padding: '16px 0', 
                  borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.03)' : 'none',
                  alignItems: 'flex-start'
                }}>
                  <div style={{ 
                    width: 32, height: 32, 
                    borderRadius: 8, 
                    background: `${log.color}10`, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    marginTop: 2
                  }}>
                    <log.icon size={16} color={log.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{log.action}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.time}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{log.target}</div>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: 20 }} onClick={() => setShowAllLogs(show => !show)}>
              {showAllLogs ? 'Ver Menos' : 'Ver Log Completo de Auditoria'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>Equipamentos Vinculados</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 500 }}>MacBook Pro 14"</div>
                  <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>ATIVO</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 500 }}>iPhone 15 Pro</div>
                  <span className="badge badge-muted" style={{ fontSize: '0.65rem' }}>OFFLINE</span>
                </div>
              </div>
            </div>
            
            <div className="card">
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16 }}>Segurança da Conta</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={14} color="var(--success)" /> Autenticação 2FA Ativa
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={14} color="var(--success)" /> Senha alterada há 15 dias
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    updateItem('users', { ...user, status: 'Pendente' });
                    showToast(`Acesso de ${user.name} redefinido.`, 'success');
                  }}
                >
                  Redefinir Acesso
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
