import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Shield, FileText, TrendingUp, AlertTriangle, Users, Clock,
  ArrowRight, Search, SendHorizonal, Radar, Globe, Database,
  ExternalLink, Activity, Wifi,
} from 'lucide-react';
import { getOverview, getGrievances, getLiveIndicators, getDataSources } from '../utils/api';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

function AnimatedNumber({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const num = parseFloat(value) || 0;
    const duration = 1200;
    const start = Date.now();
    const step = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(eased * num));
      if (progress < 1) requestAnimationFrame(step);
      else setDisplay(num);
    };
    requestAnimationFrame(step);
  }, [value]);
  return <>{typeof value === 'number' && !Number.isInteger(value) ? display.toFixed(1) : display.toLocaleString()}{suffix}</>;
}

const INDICATOR_META = {
  population: { labelKey: 'population', icon: Users, format: (v, lang) => {
    const val = (v / 1e9).toFixed(2);
    if (lang === 'kn') return val + ' ಬಿಲಿಯನ್';
    if (lang === 'hi') return val + ' बिलियन';
    return val + 'B';
  }},
  poverty_ratio: { labelKey: 'poverty_rate', icon: TrendingUp, format: v => v?.toFixed(1) + '%' },
  literacy_rate: { labelKey: 'literacy_rate', icon: FileText, format: v => v?.toFixed(1) + '%' },
  life_expectancy: { labelKey: 'life_expectancy', icon: Activity, format: (v, lang) => {
    const val = v?.toFixed(1);
    if (lang === 'kn') return val + ' ವರ್ಷ';
    if (lang === 'hi') return val + ' वर्ष';
    return val + ' yrs';
  }},
  infant_mortality: { labelKey: 'infant_mortality', icon: AlertTriangle, format: (v, lang) => {
    const val = v?.toFixed(1);
    if (lang === 'kn') return val + ' / 1000 ಜನನ';
    if (lang === 'hi') return val + ' / 1000 जन्म';
    return val + '/1000';
  }},
  gni_per_capita: { labelKey: 'gni_capita', icon: Shield, format: v => '$' + v?.toLocaleString() },
};

const SOURCE_ICONS = {
  government_portal: Shield,
  survey_dataset: Database,
  government_report: FileText,
  compiled_research: Search,
  live_api: Wifi,
  government_statistics: Globe,
};

const getTypeLabel = (type, lang) => {
  const mapping = {
    government_portal: { en: 'Government Portal', hi: 'सरकारी पोर्टल', kn: 'ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್' },
    survey_dataset: { en: 'Survey Dataset', hi: 'सर्वेक्षण डेटासेट', kn: 'ಸಮೀಕ್ಷೆ ಡೇಟಾಸೆಟ್' },
    government_report: { en: 'Government Report', hi: 'सरकारी रिपोर्ट', kn: 'ಸರ್ಕಾರಿ ವರದಿ' },
    compiled_research: { en: 'Compiled Research', hi: 'संकलित शोध', kn: 'ಸಂಕಲಿಸಿದ ಸಂಶೋಧನೆ' },
    live_api: { en: 'Live API', hi: 'लाइव एपीआई', kn: 'ಲೈವ್ API' },
    government_statistics: { en: 'Government Statistics', hi: 'सरकारी आंकड़े', kn: 'ಸರ್ಕಾರಿ ಅಂಕಿಅಂಶಗಳು' },
  };
  return mapping[type]?.[lang] || mapping[type]?.en || type;
};

const getSourceName = (name, lang) => {
  const mapping = {
    'MyScheme.gov.in': { en: 'MyScheme.gov.in', hi: 'MyScheme.gov.in', kn: 'MyScheme.gov.in' },
    'NFHS-5 (National Family Health Survey 2019-21)': { en: 'NFHS-5 (National Family Health Survey 2019-21)', hi: 'NFHS-5 (राष्ट्रीय परिवार स्वास्थ्य सर्वेक्षण 2019-21)', kn: 'NFHS-5 (ರಾಷ್ಟ್ರೀಯ ಕುಟುಂಬ ಆರೋಗ್ಯ ಸಮೀಕ್ಷೆ 2019-21)' },
    'NITI Aayog National MPI 2023': { en: 'NITI Aayog National MPI 2023', hi: 'नीति आयोग राष्ट्रीय बहुआयामी गरीबी सूचकांक 2023', kn: 'ನೀತಿ ಆಯೋಗ್ ರಾಷ್ಟ್ರೀಯ ಎಂಪಿಯೆಲ್ 2023' },
    'CPGRAMS / PAC Grievance Patterns': { en: 'CPGRAMS / PAC Grievance Patterns', hi: 'CPGRAMS / PAC शिकायत पैटर्न', kn: 'CPGRAMS / PAC ದೂರು ಮಾದರಿಗಳು' },
    'World Bank Open Data API': { en: 'World Bank Open Data API', hi: 'विश्व बैंक ओपन डेटा एपीआई', kn: 'ವಿಶ್ವ ಬ್ಯಾಂಕ್ ಓಪನ್ ಡೇಟಾ API' },
    'UIDAI Aadhaar Statistics': { en: 'UIDAI Aadhaar Statistics', hi: 'UIDAI आधार सांख्यिकी', kn: 'UIDAI ಆಧಾರ್ ಅಂಕಿಅಂಶಗಳು' },
  };
  return mapping[name]?.[lang] || mapping[name]?.en || name;
};

const getSourceDesc = (desc, lang) => {
  const mapping = {
    "Official Government of India welfare scheme discovery portal. 20 schemes extracted with eligibility, benefits, documents, and application steps.": {
      hi: "भारत सरकार का आधिकारिक कल्याणकारी योजना खोज पोर्टल। पात्रता, लाभ, दस्तावेज़ और आवेदन चरणों के साथ 20 योजनाएं निकाली गईं।",
      kn: "ಭಾರತ ಸರ್ಕಾರದ ಅಧಿಕೃತ ಕಲ್ಯಾಣ ಯೋಜನೆ ಶೋಧ ಪೋರ್ಟಲ್. ಅರ್ಹತೆ, ಪ್ರಯೋಜನಗಳು, ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಹಂತಗಳೊಂದಿಗೆ 20 ಯೋಜನೆಗಳನ್ನು ಹೊರತೆಗೆಯಲಾಗಿದೆ."
    },
    "District-level health indicators for Karnataka including literacy, infant mortality, immunization, nutrition, and sanitation data from India's largest demographic health survey.": {
      hi: "कर्नाटक के लिए जिला-स्तरीय स्वास्थ्य संकेतक जिनमें भारत के सबसे बड़े जनसांख्यिकीय स्वास्थ्य सर्वेक्षण से साक्षरता, शिशु मृत्यु दर, टीकाकरण, पोषण और स्वच्छता डेटा शामिल हैं।",
      kn: "ಕರ್ನಾಟಕದ ಜಿಲ್ಲಾ ಮಟ್ಟದ ಆರೋಗ್ಯ ಸೂಚಕಗಳು ಸಾಕ್ಷರತೆ, ಶಿಶು ಮರಣ ಪ್ರಮಾಣ, ಲಸಿಕೆ ನೀಡಿಕೆ, ಪೌಷ್ಟಿಕಾಂಶ ಮತ್ತು ನೈರ್ಮಲ್ಯದ ಡೇಟಾ ಸೇರಿದಂತೆ ಭಾರತದ ಅತಿ ದೊಡ್ಡ ಜನಸಂಖ್ಯಾ ಆರೋಗ್ಯ ಸಮೀಕ್ಷೆಯಿಂದ ಪಡೆಯಲಾಗಿದೆ."
    },
    "Multidimensional Poverty Index at district level based on NFHS-5 data. Covers 12 indicators across health, education, and standard of living dimensions.": {
      hi: "NFHS-5 डेटा पर आधारित जिला स्तर पर बहुआयामी गरीबी सूचकांक। स्वास्थ्य, शिक्षा और जीवन स्तर के आयामों में 12 संकेतकों को शामिल करता है।",
      kn: "NFHS-5 ಡೇಟಾ ಆಧಾರಿತ ಜಿಲ್ಲಾ ಮಟ್ಟದ ಬಹುಆಯಾಮದ ಬಡತನ ಸೂಚ್ಯಂಕ. ಆರೋಗ್ಯ, ಶಿಕ್ಷಣ ಮತ್ತು ಜೀವನಮಟ್ಟದ ಆಯಾಮಗಳಲ್ಲಿ 12 ಸೂಚಕಗಳನ್ನು ಒಳಗೊಂಡಿದೆ."
    },
    "Grievance category distributions compiled from CPGRAMS portal analysis, PAC report July 2025, UIDAI Annual Report 2023-24, Right to Food Campaign documentation, and investigative journalism (The Wire, Scroll.in, The Hindu, IndiaSpend).": {
      hi: "CPGRAMS पोर्टल विश्लेषण, PAC रिपोर्ट जुलाई 2025, UIDAI वार्षिक रिपोर्ट 2023-24, राइट टू फूड कैंपेन प्रलेखन और खोजी पत्रकारिता से संकलित शिकायत श्रेणी वितरण।",
      kn: "CPGRAMS ಪೋರ್ಟಲ್ ವಿಶ್ಲೇಷಣೆ, PAC ವರದಿ ಜುಲೈ 2025, UIDAI ವಾರ್ಷಿಕ ವರದಿ 2023-24, ಆಹಾರದ ಹಕ್ಕು ಅಭಿಯಾನ ಮತ್ತು ತನಿಖಾ ಪತ್ರಿಕೋದ್ಯಮದಿಂದ ಸಂಕಲಿಸಲಾದ ದೂರು ವಿಭಾಗಗಳ ಹಂಚಿಕೆ."
    },
    "Real-time development indicators for India including population, poverty ratio, literacy rate, life expectancy, GNI per capita, and internet penetration. Updated quarterly. No authentication required.": {
      hi: "भारत के लिए वास्तविक समय के विकास संकेतक जिनमें जनसंख्या, गरीबी अनुपात, साक्षरता दर, जीवन प्रत्याशा, प्रति व्यक्ति GNI और इंटरनेट पैठ शामिल हैं। त्रैमासिक रूप से अद्यतन। कोई प्रमाणीकरण आवश्यक नहीं है।",
      kn: "ಭಾರತದ ನೈಜ-ಸಮಯದ ಅಭಿವೃದ್ಧಿ ಸೂಚಕಗಳು ಜನಸಂಖ್ಯೆ, ಬಡತನದ ಪ್ರಮಾಣ, ಸಾಕ್ಷರತೆ ಪ್ರಮಾಣ, ಆಯುಷ್ಯ ನಿರೀಕ್ಷೆ, ತಲಾ GNI ಮತ್ತು ಇಂಟರ್ನೆಟ್ ಬಳಕೆ ಒಳಗೊಂಡಿವೆ. ತ್ರೈಮಾಸಿಕವಾಗಿ ನವೀಕರಿಸಲಾಗುತ್ತದೆ."
    },
    "Aadhaar authentication failure rates used to calibrate exclusion analytics. 6.5% national aggregate failure rate, 312M monthly attempts, 20.3M monthly failures. Demographic-specific rates from PAC testimony.": {
      hi: "बहिष्करण विश्लेषण को कैलिब्रेट करने के लिए उपयोग की जाने वाली आधार प्रमाणीकरण विफलता दर। 6.5% राष्ट्रीय कुल विफलता दर, 312M मासिक प्रयास, 20.3M मासिक विफलताएं।",
      kn: "ಹೊರಗಿಡುವಿಕೆ ವಿಶ್ಲೇಷಣೆಯನ್ನು ಮಾಪನ ಮಾಡಲು ಬಳಸುವ ಆಧಾರ್ ದೃಢೀಕರಣ ವಿಫಲತೆಯ ದರಗಳು. 6.5% ರಾಷ್ಟ್ರೀಯ ಒಟ್ಟು ವಿಫಲತೆ ದರ, 312M ಮಾಸಿಕ ಪ್ರಯತ್ನಗಳು, 20.3M ಮಾಸಿಕ ವೈಫಲ್ಯಗಳು."
    }
  };
  return mapping[desc]?.[lang] || desc;
};

export default function Dashboard({ t, lang }) {
  const [stats, setStats] = useState(null);
  const [grievances, setGrievances] = useState([]);
  const [liveData, setLiveData] = useState(null);
  const [liveLoading, setLiveLoading] = useState(true);
  const [dataSources, setDataSources] = useState([]);

  useEffect(() => {
    getOverview().then(setStats).catch(console.error);
    getGrievances({ limit: 5 }).then(setGrievances).catch(console.error);
    getDataSources().then(setDataSources).catch(console.error);
    getLiveIndicators()
      .then(d => { setLiveData(d); setLiveLoading(false); })
      .catch(() => setLiveLoading(false));
  }, []);

  if (!stats) return <div className="loading-spinner"><div className="spinner" /></div>;

  const cards = [
    { label: t.dashboard.total_schemes, value: stats.active_schemes, icon: Shield, color: 'var(--accent-primary)', bg: 'rgba(13,148,136,0.1)' },
    { label: t.dashboard.total_grievances, value: stats.total_grievances, icon: FileText, color: '#2563eb', bg: 'var(--color-info-soft)' },
    { label: t.dashboard.resolution_rate, value: stats.resolution_rate, suffix: '%', icon: TrendingUp, color: '#059669', bg: 'var(--color-success-soft)' },
    { label: t.dashboard.exclusion_alerts, value: stats.exclusion_alerts, icon: AlertTriangle, color: '#dc2626', bg: 'var(--color-danger-soft)' },
    { label: t.dashboard.beneficiaries, value: stats.total_beneficiaries_impacted, icon: Users, color: '#7c3aed', bg: 'var(--color-purple-soft)' },
    { label: t.dashboard.avg_resolution, value: stats.avg_resolution_hours, suffix: 'h', icon: Clock, color: '#d97706', bg: 'rgba(245,158,11,0.1)' },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>{t.dashboard.title}</h2>
        <p>{t.dashboard.subtitle}</p>
      </div>

      <div className="stats-grid">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={i} className="stat-card" custom={i} initial="hidden" animate="visible" variants={fadeUp}>
              <div className="stat-icon" style={{ background: card.bg }}>
                <Icon style={{ color: card.color }} />
              </div>
              <div className="stat-info">
                <div className="stat-value" style={{ color: card.color }}>
                  <AnimatedNumber value={card.value} suffix={card.suffix || ''} />
                </div>
                <div className="stat-label">{card.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Live India Indicators - World Bank API */}
      <motion.div
        className="glass-card-static"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        style={{ marginBottom: '1.5rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.5rem' }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%',
            background: liveData ? '#10b981' : '#ef4444',
            boxShadow: liveData ? '0 0 8px #10b981' : '0 0 8px #ef4444',
            animation: 'pulse 2s infinite',
          }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
            <Globe size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
            {t.dashboard.live_indicators}
          </h3>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
            {t.dashboard.live_indicators_sub}
          </span>
        </div>

        {liveLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <div className="spinner" style={{ width: 18, height: 18 }} /> {t.common.fetching_live}
          </div>
        ) : liveData ? (
          <div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '12px',
              marginBottom: '8px'
            }}>
              {Object.entries(liveData).map(([key, data]) => {
                const meta = INDICATOR_META[key] || { labelKey: key, icon: Globe, format: v => v };
                const Icon = meta.icon;
                const label = t.common[meta.labelKey] || key;
                return (
                  <div
                    key={key}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(255,255,255,0.5)',
                      border: '1px solid rgba(0,0,0,0.05)',
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <Icon size={14} style={{ color: 'var(--accent-primary)' }} />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {label}
                      </span>
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {data.latest_value != null ? meta.format(data.latest_value, lang) : 'N/A'}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {data.latest_year ? `${lang === 'kn' ? 'ವರ್ಷ: ' : lang === 'hi' ? 'वर्ष: ' : 'Year: '}${data.latest_year}` : ''} | World Bank
                    </div>
                  </div>
                );
              })}
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '4px 0 0', fontStyle: 'italic' }}>
              ℹ️ {t.common.world_bank_lag_note}
            </p>
          </div>
        ) : (
          <div style={{ padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            {t.common.live_error}
          </div>
        )}
      </motion.div>

      <div className="charts-grid">
        <motion.div className="glass-card-static" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
            {t.dashboard.quick_actions}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link to="/welfare-hub" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
              <Search size={16} /> {t.nav.welfare_hub} <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </Link>
            <Link to="/file-grievance" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
              <SendHorizonal size={16} /> {t.nav.file_grievance} <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </Link>
            <Link to="/bias-analytics" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
              <Radar size={16} /> {t.nav.bias_analytics} <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
            </Link>
          </div>
        </motion.div>

        <motion.div className="glass-card-static" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
            {t.dashboard.recent_grievances}
          </h3>
          {grievances.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t.common.no_grievances}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {grievances.slice(0, 5).map((g) => (
                <Link
                  key={g.tracking_id}
                  to={`/track-grievance?id=${g.tracking_id}`}
                  style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 12px', borderRadius: 'var(--radius-md)',
                    background: 'rgba(255,255,255,0.4)', border: '1px solid rgba(0,0,0,0.05)',
                    textDecoration: 'none', color: 'inherit', transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.7)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.4)'}
                >
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{g.applicant_name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {g.tracking_id} &middot; {t.districts[g.district] || g.district}
                    </div>
                  </div>
                  <span className={`status-badge status-${g.status}`}>
                    {t.status[g.status] || g.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Data Sources & Provenance */}
      {dataSources.length > 0 && (
        <motion.div
          className="glass-card-static"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          style={{ marginTop: '1.5rem' }}
        >
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>
              <Database size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              {t.dashboard.data_sources}
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              {t.dashboard.data_sources_sub}
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '12px',
          }}>
            {dataSources.map((src, i) => {
              const Icon = SOURCE_ICONS[src.type] || Database;
              const isLive = src.type === 'live_api';
              return (
                <div
                  key={i}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: isLive ? 'rgba(16,185,129,0.05)' : 'rgba(255,255,255,0.5)',
                    border: isLive ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(0,0,0,0.05)',
                    transition: 'transform 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Icon size={16} style={{ color: isLive ? '#10b981' : 'var(--accent-primary)' }} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {getSourceName(src.name, lang)}
                    </span>
                    {isLive && (
                      <span style={{
                        fontSize: '0.6rem', padding: '2px 6px', borderRadius: 20,
                        background: '#10b981', color: 'white', fontWeight: 700,
                      }}>LIVE</span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: '0 0 8px', lineHeight: 1.4 }}>
                    {getSourceDesc(src.description, lang)}
                  </p>
                  <div style={{ display: 'flex', gap: 12, fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    <span>{src.records} {t.common.records}</span>
                    <span>{src.last_updated}</span>
                    <span>{src.license}</span>
                  </div>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        fontSize: '0.7rem', color: 'var(--accent-primary)',
                        marginTop: 6, textDecoration: 'none',
                      }}
                    >
                      <ExternalLink size={10} /> {t.common.view_source}
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
