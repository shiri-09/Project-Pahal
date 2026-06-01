import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Search, FileText, Radar, SendHorizonal, Flame,
} from 'lucide-react';

const navItems = [
  { section: 'modules' },
  { to: '/', icon: LayoutDashboard, labelKey: 'overview' },
  { to: '/welfare-hub', icon: Search, labelKey: 'welfare_hub' },
  { section: 'grievances' },
  { to: '/file-grievance', icon: SendHorizonal, labelKey: 'file_grievance' },
  { to: '/track-grievance', icon: FileText, labelKey: 'track_grievance' },
  { section: 'analytics' },
  { to: '/bias-analytics', icon: Radar, labelKey: 'bias_analytics' },
];

export default function Sidebar({ t, lang, setLang }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <Flame size={22} />
        </div>
        <div className="sidebar-brand-text">
          <h1>{t.brand}</h1>
          <span>{t.tagline}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item, i) => {
          if (item.section) {
            return (
              <div key={i} className="sidebar-section-label">
                {t.nav[item.section]}
              </div>
            );
          }
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `sidebar-link${isActive ? ' active' : ''}`
              }
            >
              <Icon size={18} />
              <span>{t.nav[item.labelKey]}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="lang-switcher">
          {['en', 'hi', 'kn'].map((l) => (
            <button
              key={l}
              className={`lang-btn${lang === l ? ' active' : ''}`}
              onClick={() => setLang(l)}
            >
              {l === 'en' ? 'ENG' : l === 'hi' ? 'हिं' : 'ಕನ್'}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
