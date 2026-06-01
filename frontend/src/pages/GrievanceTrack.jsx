import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Search, Inbox } from 'lucide-react';
import { getGrievance } from '../utils/api';

const getTimelineNote = (note, lang) => {
  const mapping = {
    "Grievance filed via Project Pahal welfare center kiosk": {
      hi: "प्रोजेक्ट पहल कल्याण केंद्र कियोस्क के माध्यम से शिकायत दर्ज की गई",
      kn: "ಪ್ರಾಜೆಕ್ಟ್ ಪಹಲ್ ಕಲ್ಯಾಣ ಕೇಂದ್ರದ ಕಿಯೋಸ್ಕ್ ಮೂಲಕ ದೂರು ದಾಖಲಿಸಲಾಗಿದೆ"
    },
    "Case assigned to District Welfare Officer for verification": {
      hi: "सत्यापन के लिए मामला जिला कल्याण अधिकारी को सौंपा गया",
      kn: "ಪರಿಶೀಲನೆಗಾಗಿ ಪ್ರಕರಣವನ್ನು ಜಿಲ್ಲಾ ಕಲ್ಯಾಣ ಅಧಿಕಾರಿಗೆ ನಿಯೋಜಿಸಲಾಗಿದೆ"
    },
    "Field investigation initiated, welfare officer dispatched": {
      hi: "क्षेत्रीय जांच शुरू की गई, कल्याण अधिकारी को भेजा गया",
      kn: "ಸ್ಥಳ ತನಿಖೆ ಪ್ರಾರಂಭಿಸಲಾಗಿದೆ, ಕಲ್ಯಾಣ ಅಧಿಕಾರಿಯನ್ನು ಕಳುಹಿಸಲಾಗಿದೆ"
    },
    "Issue resolved, benefits restored to beneficiary": {
      hi: "मामले का समाधान हुआ, लाभार्थी को लाभ बहाल कर दिया गया",
      kn: "ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲಾಗಿದೆ, ಫಲಾನುಭವಿಗೆ ಪ್ರಯೋಜನಗಳನ್ನು ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ"
    },
    "Escalated to District Collector office, unresolved beyond SLA": {
      hi: "जिला कलेक्टर कार्यालय में स्थानांतरित, SLA से अधिक समय से अनसुलझा",
      kn: "ಜಿಲ್ಲಾಧಿಕಾರಿ ಕಚೇರಿಗೆ ಮೇಲ್ಮನವಿ ಸಲ್ಲಿಸಲಾಗಿದೆ, ನಿಗದಿತ ಸಮಯ ಮೀರಿದರೂ ಪರಿಹಾರವಾಗಿಲ್ಲ"
    }
  };
  return mapping[note]?.[lang] || note;
};

export default function GrievanceTrack({ t, lang }) {
  const [searchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (searchParams.get('id')) handleSearch(searchParams.get('id'));
  }, []);

  const handleSearch = async (id) => {
    const searchId = (id || trackingId).trim();
    if (!searchId) return;
    setLoading(true);
    setError('');
    setGrievance(null);
    try {
      const res = await getGrievance(searchId);
      setGrievance(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '';
    const date = new Date(d);
    return date.toLocaleDateString(lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>{t.grievance.track_title}</h2>
        <p>{t.grievance.track_subtitle}</p>
      </div>

      {/* Search */}
      <div className="tracker-search">
        <div className="tracker-search-row">
          <div className="search-input-wrapper" style={{ flex: 1 }}>
            <Search />
            <input
              type="text"
              className="search-input"
              placeholder={t.grievance.search_placeholder}
              value={trackingId}
              onChange={e => setTrackingId(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}
            />
          </div>
          <button className="btn btn-primary" onClick={() => handleSearch()} disabled={loading}>
            {loading ? '...' : t.grievance.search_btn}
          </button>
        </div>
      </div>

      {error && (
        <div className="empty-state">
          <Inbox />
          <h3>{error}</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            {lang === 'kn' ? 'ದಯವಿಟ್ಟು ಟ್ರ್ಯಾಕಿಂಗ್ ID ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : lang === 'hi' ? 'कृपया ट्रैकिंग आईडी जांचें और पुन: प्रयास करें।' : 'Please check the tracking ID and try again.'}
          </p>
        </div>
      )}

      {grievance && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 'var(--space-xl)', alignItems: 'start' }}>
            {/* Main Info */}
            <div>
              {/* Header */}
              <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-md)' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      {t.common.details_label_id}
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 900, background: 'var(--gradient-accent)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                      {grievance.tracking_id}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`status-badge status-${grievance.status}`}>
                      {t.status[grievance.status] || grievance.status}
                    </span>
                    <div style={{ marginTop: 4 }}>
                      <span className={`priority-badge priority-${grievance.priority}`}>
                        {t.priority[grievance.priority] || grievance.priority}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--border-glass)' }}>
                  {[
                    [t.common.details_label_name, grievance.applicant_name],
                    [t.common.details_label_age, `${grievance.applicant_age} ${t.common.years}`],
                    [t.common.details_label_district, t.districts[grievance.district] || grievance.district],
                    [t.common.details_label_type, t.grievance.types[grievance.complaint_type] || grievance.complaint_type],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: 2 }}>{value}</div>
                    </div>
                  ))}
                </div>

                {grievance.description && (
                  <div style={{ marginTop: 'var(--space-md)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--border-glass)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                      {t.common.details_label_desc}
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{grievance.description}</p>
                  </div>
                )}
              </div>

              {/* Timeline */}
              <div className="glass-card-static">
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>
                  {t.common.status_timeline}
                </h3>
                <div className="timeline">
                  {(grievance.status_history || []).map((item, i, arr) => (
                    <div key={i} className={`timeline-item${i === arr.length - 1 ? ' active' : ''}`}>
                      <div className="timeline-dot" />
                      <div className="timeline-content">
                        <h4>{t.status[item.status] || item.status}</h4>
                        <p>{getTimelineNote(item.note, lang)}</p>
                        <time>{formatDate(item.timestamp)}</time>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* QR Code */}
            <div className="glass-card-static" style={{ textAlign: 'center', position: 'sticky', top: 'var(--space-xl)' }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>
                {t.common.qr_code_title}
              </h4>
              <QRCodeSVG
                value={`PAHAL:${grievance.tracking_id}`}
                size={200}
                bgColor="#ffffff"
                fgColor="#1e293b"
                level="H"
                includeMargin
                style={{ borderRadius: 'var(--radius-md)' }}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-md)' }}>
                {t.common.qr_code_sub}
              </p>
              <div style={{ marginTop: 'var(--space-md)', padding: '8px 12px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {t.common.filed_on}: {formatDate(grievance.created_at)}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
