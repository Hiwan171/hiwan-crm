import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Edit, Trash2, User, Copy, History } from 'lucide-react';

export default function ActionMenu({ options, onAction }) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, openUp: false });
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', () => setIsOpen(false), { once: true });
      window.addEventListener('resize', () => setIsOpen(false), { once: true });
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleToggle = (e) => {
    e.stopPropagation();
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuHeight = 220; // Estimated max height
      const spaceBelow = window.innerHeight - rect.bottom;
      const shouldOpenUp = spaceBelow < menuHeight && rect.top > menuHeight;
      
      setCoords({
        top: shouldOpenUp ? rect.top - 8 : rect.bottom + 8,
        left: rect.right,
        openUp: shouldOpenUp
      });
    }
    setIsOpen(!isOpen);
  };

  const handleAction = (action) => {
    setIsOpen(false);
    if (onAction) onAction(action);
  };

  const defaultOptions = [
    { label: 'Editar', icon: Edit, action: 'edit' },
    { label: 'Ver Perfil', icon: User, action: 'view' },
    { label: 'Duplicar', icon: Copy, action: 'duplicate' },
    { label: 'Histórico', icon: History, action: 'history' },
    { label: 'Excluir', icon: Trash2, action: 'delete', danger: true },
  ];

  const displayOptions = options || defaultOptions;

  const menuContent = (
    <div 
      ref={menuRef}
      className="action-dropdown glass" 
      style={{ 
        position: 'fixed', 
        top: coords.top,
        left: coords.left,
        transform: coords.openUp ? 'translate(-100%, -100%)' : 'translate(-100%, 0)',
        zIndex: 99999,
        background: 'rgba(22, 22, 22, 0.98)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        boxShadow: '0 10px 40px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05)',
        minWidth: 190,
        overflow: 'hidden',
        padding: '6px',
        animation: coords.openUp ? 'dropdownUpIn 0.2s ease-out' : 'dropdownIn 0.2s ease-out',
        transformOrigin: coords.openUp ? 'bottom right' : 'top right'
      }}
    >
      {displayOptions.map((opt, i) => {
        const IconComponent = opt.icon;
        return (
          <React.Fragment key={opt.label}>
            {opt.danger && i > 0 && <div style={{ height: 1, background: 'var(--border)', margin: '4px 8px' }} />}
            <button
              className="dropdown-item"
              onClick={(e) => { e.stopPropagation(); handleAction(opt.action); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                width: '100%',
                padding: '10px 14px',
                border: 'none',
                background: 'none',
                color: opt.danger ? 'var(--danger)' : 'var(--text-secondary)',
                fontSize: '0.82rem',
                fontWeight: 500,
                cursor: 'pointer',
                borderRadius: 8,
                textAlign: 'left',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: 28, height: 28,
                borderRadius: 6,
                background: opt.danger ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.03)',
                color: opt.danger ? 'var(--danger)' : 'inherit'
              }}>
                {IconComponent && <IconComponent size={14} />}
              </div>
              <span style={{ flex: 1 }}>{opt.label}</span>
            </button>
          </React.Fragment>
        );
      })}
      <style>{`
        @keyframes dropdownIn {
          from { opacity: 0; transform: translate(-100%, -10px) scale(0.95); }
          to { opacity: 1; transform: translate(-100%, 0) scale(1); }
        }
        @keyframes dropdownUpIn {
          from { opacity: 0; transform: translate(-100%, calc(-100% + 10px)) scale(0.95); }
          to { opacity: 1; transform: translate(-100%, -100%) scale(1); }
        }
        .dropdown-item:hover {
          background: rgba(255,255,255,0.05) !important;
          color: var(--text-primary) !important;
          transform: translateX(4px);
        }
        .dropdown-item:hover div {
          background: var(--accent-dim) !important;
          color: var(--accent) !important;
        }
      `}</style>
    </div>
  );

  return (
    <div className="action-menu-container" style={{ display: 'inline-block' }}>
      <button 
        ref={buttonRef}
        className={`icon-btn ${isOpen ? 'active' : ''}`} 
        style={{ 
          width: 28, height: 28, 
          background: isOpen ? 'var(--accent-dim)' : 'transparent',
          borderColor: isOpen ? 'var(--accent)' : 'var(--border)'
        }} 
        onClick={handleToggle}
        title="Mais ações"
        aria-label="Abrir menu de ações"
      >
        <MoreHorizontal size={14} color={isOpen ? 'var(--accent)' : 'var(--text-secondary)'} />
      </button>

      {isOpen && createPortal(menuContent, document.body)}
    </div>
  );
}
