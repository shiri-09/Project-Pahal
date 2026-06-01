import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, Inbox } from 'lucide-react';
import { getSchemes } from '../utils/api';
import schemeTranslations from '../data/schemeTranslations';

const CAT_COLORS = {
  pension: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
  health: { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
  ration: { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
  education: { bg: 'rgba(168,85,247,0.12)', color: '#a855f7' },
  housing: { bg: 'rgba(249,115,22,0.12)', color: '#f97316' },
  employment: { bg: 'rgba(6,182,212,0.12)', color: '#06b6d4' },
  financial: { bg: 'rgba(234,179,8,0.12)', color: '#eab308' },
  disability: { bg: 'rgba(236,72,153,0.12)', color: '#ec4899' },
  welfare: { bg: 'rgba(139,92,246,0.12)', color: '#8b5cf6' },
};

export default function WelfareHub({ t, lang }) {
  const [schemes, setSchemes] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    if (state) params.state = state;
    const timer = setTimeout(() => {
      getSchemes(params).then(setSchemes).catch(console.error).finally(() => setLoading(false));
    }, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [search, category, state]);

  const getName = (s) => lang === 'hi' && s.name_hi ? s.name_hi : lang === 'kn' && s.name_kn ? s.name_kn : s.name;
  const getDesc = (s) => {
    const trans = schemeTranslations[lang]?.descriptions?.[s.id];
    if (trans) return trans;
    return lang === 'hi' && s.description_hi ? s.description_hi : lang === 'kn' && s.description_kn ? s.description_kn : s.description;
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>{t.hub.title}</h2>
        <p>{t.hub.subtitle}</p>
      </div>

      <div className="search-filters">
        <div className="search-input-wrapper">
          <Search />
          <input
            type="text"
            className="search-input"
            placeholder={t.hub.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{t.hub.all_categories}</option>
          <option value="pension">{t.categories.pension}</option>
          <option value="health">{t.categories.health}</option>
          <option value="ration">{t.categories.ration}</option>
          <option value="education">{t.categories.education}</option>
          <option value="housing">{t.categories.housing}</option>
          <option value="employment">{t.categories.employment}</option>
          <option value="financial">{t.categories.financial}</option>
          <option value="disability">{t.categories.disability}</option>
          <option value="welfare">{t.categories.welfare}</option>
        </select>
        <select className="filter-select" value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">{t.hub.all_states}</option>
          <option value="Central">{t.states.central}</option>
          <option value="Karnataka">{t.states.karnataka}</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : schemes.length === 0 ? (
        <div className="empty-state">
          <Inbox />
          <h3>{t.hub.no_results}</h3>
        </div>
      ) : (
        <div className="schemes-grid">
          {schemes.map((scheme, i) => {
            const catColor = CAT_COLORS[scheme.category] || CAT_COLORS.welfare;
            return (
              <motion.div
                key={scheme.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.35 }}
              >
                <Link to={`/welfare-hub/${scheme.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div className="scheme-card">
                    <div className="scheme-card-header">
                      <div className="scheme-icon" style={{ background: catColor.bg, color: catColor.color }}>
                        <Shield size={20} />
                      </div>
                      <div>
                        <span className="scheme-category-badge" style={{ background: catColor.bg, color: catColor.color }}>
                          {t.categories[scheme.category] || scheme.category}
                        </span>
                        <h3>{getName(scheme)}</h3>
                      </div>
                    </div>
                    <div className="scheme-card-body">
                      <p>{getDesc(scheme)}</p>
                    </div>
                    <div className="scheme-card-footer">
                      <span className="scheme-ministry">
                        {t.ministries[scheme.ministry] || scheme.ministry}
                      </span>
                      <ArrowRight size={16} className="scheme-arrow" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Shield({ size }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  );
}
