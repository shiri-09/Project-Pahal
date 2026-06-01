import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, FileText, ListChecks, Award, ClipboardList } from 'lucide-react';
import { getScheme } from '../utils/api';
import schemeTranslations from '../data/schemeTranslations';

const CAT_COLORS = {
  pension: '#f59e0b', health: '#10b981', ration: '#3b82f6', education: '#a855f7',
  housing: '#f97316', employment: '#06b6d4', financial: '#eab308',
  disability: '#ec4899', welfare: '#8b5cf6',
};

export default function SchemeDetail({ t, lang }) {
  const { id } = useParams();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getScheme(id).then(setScheme).catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!scheme) return <div className="empty-state"><h3>{lang === 'kn' ? 'ಯೋಜನೆ ಕಂಡುಬಂದಿಲ್ಲ' : lang === 'hi' ? 'योजना नहीं मिली' : 'Scheme not found'}</h3></div>;

  const color = CAT_COLORS[scheme.category] || '#f59e0b';
  const bgSoft = color + '1a';
  const getName = (s) => lang === 'hi' && s.name_hi ? s.name_hi : lang === 'kn' && s.name_kn ? s.name_kn : s.name;
  
  const getDesc = (s) => {
    const trans = schemeTranslations[lang]?.descriptions?.[s.id];
    if (trans) return trans;
    return lang === 'hi' && s.description_hi ? s.description_hi : lang === 'kn' && s.description_kn ? s.description_kn : s.description;
  };

  const getBenefits = (s) => {
    const trans = schemeTranslations[lang]?.benefits?.[s.id];
    if (trans) return trans;
    return lang === 'hi' && s.benefits_hi ? s.benefits_hi : s.benefits;
  };

  const translateDoc = (doc) => {
    if (!doc) return '';
    return schemeTranslations[lang]?.documents?.[doc.trim()] || doc;
  };

  const translateStep = (step) => {
    if (!step) return '';
    return schemeTranslations[lang]?.steps?.[step.trim()] || step;
  };

  const elig = scheme.eligibility || {};

  return (
    <motion.div className="scheme-detail fade-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <Link to="/welfare-hub" className="back-link">
        <ArrowLeft size={16} /> {t.detail.back}
      </Link>

      <div className="scheme-detail-header">
        <div className="scheme-detail-icon" style={{ background: bgSoft, color }}>
          <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <div className="scheme-detail-title">
          <span className="scheme-category-badge" style={{ background: bgSoft, color }}>
            {t.categories[scheme.category] || scheme.category}
          </span>
          <h2>{getName(scheme)}</h2>
          <p className="ministry">
            {t.ministries[scheme.ministry] || scheme.ministry} &middot; {t.states[scheme.state?.toLowerCase()] || scheme.state}
          </p>
        </div>
      </div>

      <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)' }}>
        <p style={{ fontSize: '0.95rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          {getDesc(scheme)}
        </p>
      </div>

      {/* Benefits */}
      <div className="detail-section">
        <h3><Award size={18} /> {t.detail.benefits}</h3>
        <div className="glass-card-static" style={{ background: bgSoft, borderColor: color + '33' }}>
          <p style={{ fontSize: '1rem', fontWeight: 600, color }}>{getBenefits(scheme)}</p>
        </div>
      </div>

      {/* Eligibility */}
      <div className="detail-section">
        <h3><ClipboardList size={18} /> {t.detail.eligibility}</h3>
        <div className="eligibility-grid">
          {elig.min_age !== undefined && (
            <div className="eligibility-item">
              <div className="label">{t.detail.min_age}</div>
              <div className="value">{elig.min_age} {t.common.age_suffix}</div>
            </div>
          )}
          {elig.max_age !== undefined && (
            <div className="eligibility-item">
              <div className="label">{t.detail.max_age}</div>
              <div className="value">{elig.max_age} {t.common.age_suffix}</div>
            </div>
          )}
          {elig.max_income !== undefined && (
            <div className="eligibility-item">
              <div className="label">{t.detail.max_income}</div>
              <div className="value">₹{elig.max_income.toLocaleString()}</div>
            </div>
          )}
          {elig.gender && (
            <div className="eligibility-item">
              <div className="label">{t.detail.gender}</div>
              <div className="value" style={{ textTransform: 'capitalize' }}>
                {elig.gender === 'female' ? (lang === 'kn' ? 'ಮಹಿಳೆ' : lang === 'hi' ? 'महिला' : 'Female') : (lang === 'kn' ? 'ಎಲ್ಲರೂ' : lang === 'hi' ? 'सभी' : 'All')}
              </div>
            </div>
          )}
          {elig.disability_only && (
            <div className="eligibility-item">
              <div className="label">{t.categories.disability}</div>
              <div className="value">
                {lang === 'kn' ? 'ಅಗತ್ಯವಿದೆ (40% +)' : lang === 'hi' ? 'आवश्यक (40% +)' : 'Required (40%+)'}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Documents */}
      {scheme.documents_required?.length > 0 && (
        <div className="detail-section">
          <h3><FileText size={18} /> {t.detail.documents}</h3>
          <div className="glass-card-static">
            <ul className="doc-list">
              {scheme.documents_required.map((doc, i) => (
                <li key={i}>
                  <CheckCircle size={16} style={{ color: 'var(--color-success)', flexShrink: 0 }} />
                  {translateDoc(doc)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Application Steps */}
      {scheme.application_steps?.length > 0 && (
        <div className="detail-section">
          <h3><ListChecks size={18} /> {t.detail.steps}</h3>
          <div className="glass-card-static">
            <ul className="step-list">
              {scheme.application_steps.map((step, i) => (
                <li key={i}>
                  <span className="step-number">{i + 1}</span>
                  {translateStep(step)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div style={{ marginTop: 'var(--space-xl)' }}>
        <Link to="/file-grievance" className="btn btn-primary btn-lg">
          {t.detail.apply_now} <ArrowLeft size={16} style={{ transform: 'rotate(180deg)' }} />
        </Link>
      </div>
    </motion.div>
  );
}
