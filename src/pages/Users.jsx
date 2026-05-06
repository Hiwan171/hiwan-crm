import { Users as UsersIcon, Plus, Mail, Shield, Zap, Key, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';
import ActionMenu from '../components/ActionMenu';

export default function UsersPage() {
  const {
    users, setUsers, searchQuery, user: currentUser, setActiveModal, setViewingItem,
    setActivePage, openEditModal, showToast, confirmAction, deleteWithUndo, isBootLoading
  } = useData();



  const isAdmin = currentUser.role === 'Administrador' || currentUser.role === 'Gestor';

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadge = (role) => {
    switch(role) {
      case 'Administrador': return { color: '#FF6B2B', bg: 'rgba(255,107,43,0.1)' };
      case 'Gestor': return { color: '#3B82F6', bg: 'rgba(59,130,246,0.1)' };
      default: return { color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)' };
    }
  };

  return (
    <div className="page-content" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestão de Equipe</h1>
          <p className="page-subtitle">Controle de acessos e permissões administrativas</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" style={{ boxShadow: '0 4px 15px rgba(255,107,43,0.3)' }} onClick={() => setActiveModal('user')}>
            <Plus size={16} /> Convidar Usuário
          </button>
        )}
      </div>

      {/* KPI Cards for Users */}
      <div className="team-kpi-grid">
        {[
          { label: 'Total de Membros', value: users.length, icon: UsersIcon, color: '#3B82F6' },
          { label: 'Administradores', value: users.filter(u => u.role === 'Administrador').length, icon: ShieldCheck, color: '#FF6B2B' },
          { label: 'Convites Pendentes', value: users.filter(u => u.status === 'Pendente').length, icon: Mail, color: '#F59E0B' },
        ].map((kpi, i) => (
          <div key={i} className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: 16, background: 'linear-gradient(145deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0) 100%)' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${kpi.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <kpi.icon size={22} color={kpi.color} />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>{kpi.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: 0, border: '1px solid var(--border)', background: 'rgba(15,15,15,0.4)', backdropFilter: 'blur(10px)' }}>
        <table className="contacts-table" style={{ borderCollapse: 'separate', borderSpacing: '0 0' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
              <th style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>Membro da Equipe</th>
              <th style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>Acesso Principal</th>
              <th style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>Status da Conta</th>
              <th style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', textAlign: 'right' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {isBootLoading && Array.from({ length: 4 }).map((_, index) => (
              <tr key={`user-skeleton-${index}`}>
                <td colSpan={4}><div className="skeleton-row" /></td>
              </tr>
            ))}

            {!isBootLoading && filtered.length === 0 && (
              <tr>
                <td colSpan={4}>
                  <div className="empty-state premium-empty">
                    <strong>Nenhum membro encontrado</strong>
                    <span>Ajuste a busca ou convide um novo usuario.</span>
                  </div>
                </td>
              </tr>
            )}

            {!isBootLoading && filtered.map(u => {
              const roleInfo = getRoleBadge(u.role);
              const initials = u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
              return (
                <tr key={u.id} className="table-row-hover" style={{ transition: 'all 0.2s' }}>
                  <td style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div className="avatar" style={{ 
                        width: 40, height: 40, 
                        fontSize: '0.85rem', 
                        border: u.id === currentUser.id ? '2px solid var(--accent)' : '1px solid var(--border)',
                        boxShadow: u.id === currentUser.id ? '0 0 10px rgba(255,107,43,0.3)' : 'none',
                        overflow: 'hidden'
                      }}>
                        {u.avatar ? <img src={u.avatar} alt={u.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : initials}
                      </div>

                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          {u.name}
                          {u.id === currentUser.id && <span className="badge badge-accent" style={{ fontSize: '0.6rem', padding: '1px 6px' }}>VOCÊ</span>}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      gap: 8, 
                      padding: '6px 12px', 
                      borderRadius: 8, 
                      background: roleInfo.bg, 
                      color: roleInfo.color,
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: `1px solid ${roleInfo.color}30`
                    }}>
                      <Shield size={12} />
                      {u.role.toUpperCase()}
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ 
                        width: 8, height: 8, 
                        borderRadius: '50%', 
                        background: u.status === 'Ativo' ? 'var(--success)' : 'var(--warning)',
                        boxShadow: `0 0 8px ${u.status === 'Ativo' ? 'var(--success)' : 'var(--warning)'}80`
                      }} />
                      <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)' }}>{u.status}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.03)', textAlign: 'right' }}>
                    {isAdmin && (
                      <ActionMenu onAction={(a) => {
                        if (a === 'delete') {
                          if (u.id === currentUser.id) {
                            showToast('Você não pode excluir a sua própria conta.', 'warning');
                            return;
                          }
                          confirmAction({
                            title: 'Remover usuário?',
                            message: `${u.name} perdera acesso ao CRM. Voce podera desfazer logo apos a exclusao.`,
                            confirmLabel: 'Remover',
                            danger: true,
                            onConfirm: () => deleteWithUndo('users', u, u.name),
                          });
                        } else if (a === 'duplicate') {
                          const newUser = {
                            ...u,
                            id: Math.max(0, ...users.map(item => Number(item.id)).filter(Number.isFinite)) + 1,
                            name: `${u.name} (Cópia)`,
                            status: 'Pendente',
                          };
                          setUsers([...users, newUser]);
                          showToast('Usuário duplicado como convite pendente.', 'success');
                        } else if (a === 'view' || a === 'history') {
                          setViewingItem(u);
                          setActivePage('user_profile');
                        } else if (a === 'edit') {
                          openEditModal('user', u);
                        }

                      }} />
                    )}
                  </td>

                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* RBAC Info Section */}
      <div style={{ marginTop: 24, padding: '24px', background: 'rgba(255,107,43,0.03)', borderRadius: 16, border: '1px solid rgba(255,107,43,0.1)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.05 }}>
          <Shield size={120} color="var(--accent)" />
        </div>
        
        <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Zap size={18} color="var(--accent)" fill="var(--accent)" /> Configuração de Permissões (RBAC)
        </h4>
        
        <div className="permission-grid">
          {[
            { 
              title: 'Administradores', 
              color: 'var(--success)', 
              icon: Key,
              desc: 'Controle total sobre faturamento, segurança, usuários e exclusão definitiva de registros.' 
            },
            { 
              title: 'Gestores', 
              color: 'var(--accent)', 
              icon: ShieldCheck,
              desc: 'Gerenciamento de pipeline, aprovação de negócios e visualização de relatórios avançados.' 
            },
            { 
              title: 'Vendedores', 
              color: 'var(--text-muted)', 
              icon: UsersIcon,
              desc: 'Operação de leads e contatos. Sem permissão para exclusão ou acesso a dados financeiros.' 
            }
          ].map((item, i) => (
            <div key={i}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <item.icon size={14} color={item.color} />
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: item.color }}>{item.title}</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .table-row-hover:hover {
          background: rgba(255,255,255,0.02) !important;
          transform: scale(1.002);
        }
        .page-content {
          animation: slideUp 0.4s ease-out;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
