import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle, User, AlertTriangle, ClipboardCheck } from 'lucide-react';
import { fileGrievance, getSchemes } from '../utils/api';

const DISTRICTS = [
  'Kalaburagi', 'Bengaluru Urban', 'Raichur', 'Yadgir', 'Bidar',
  'Dharwad', 'Mysuru', 'Tumkur', 'Bellary', 'Davangere',
  'Bagalkote', 'Belagavi', 'Mandya', 'Hassan', 'Shimoga',
];

const COMPLAINT_TYPES = [
  'connectivity', 'facial_recognition', 'data_mismatch',
  'biometric', 'algorithmic_bias', 'grievance_barrier',
];

export default function GrievanceFile({ t, lang }) {
  const [step, setStep] = useState(0);
  const [schemes, setSchemes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({
    applicant_name: '', applicant_phone: '', applicant_age: '',
    district: '', scheme_id: '', complaint_type: '', description: '',
  });

  useEffect(() => {
    getSchemes().then(setSchemes).catch(console.error);
  }, []);

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const canNext = () => {
    if (step === 0) return form.applicant_name && form.district && form.applicant_age;
    if (step === 1) return form.complaint_type;
    return true;
  };

  const getSchemeName = (s) => lang === 'hi' && s.name_hi ? s.name_hi : lang === 'kn' && s.name_kn ? s.name_kn : s.name;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        applicant_age: parseInt(form.applicant_age) || 0,
        scheme_id: form.scheme_id ? parseInt(form.scheme_id) : null,
      };
      const res = await fileGrievance(payload);
      setResult(res);
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <h2>{t.grievance.file_title}</h2>
        </div>
        <div className="glass-card-static" style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className="success-screen">
            <motion.div className="success-icon" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
              <CheckCircle />
            </motion.div>
            <h3>{t.grievance.success_title}</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
              {t.grievance.success_msg}
            </p>
            <div className="tracking-id">{result.tracking_id}</div>
            <div className="qr-section">
              <QRCodeSVG
                value={`PAHAL:${result.tracking_id}`}
                size={180}
                bgColor="#ffffff"
                fgColor="#1e293b"
                level="H"
                includeMargin
              />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 'var(--space-md)' }}>
                {t.common.qr_code_sub}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const steps = [t.grievance.step1, t.grievance.step2, t.grievance.step3];
  const stepIcons = [User, AlertTriangle, ClipboardCheck];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>{t.grievance.file_title}</h2>
        <p>{t.grievance.file_subtitle}</p>
      </div>

      <div className="wizard-container">
        {/* Stepper */}
        <div className="wizard-steps">
          {steps.map((label, i) => {
            const Icon = stepIcons[i];
            return (
              <div key={i} className={`wizard-step${i === step ? ' active' : ''}${i < step ? ' completed' : ''}`}>
                <div className="wizard-step-circle">
                  {i < step ? <CheckCircle size={16} /> : <Icon size={16} />}
                </div>
                <span className="wizard-step-label">{label}</span>
              </div>
            );
          })}
        </div>

        <div className="glass-card-static">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="step0" className="wizard-form-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="form-group">
                  <label className="form-label">{t.grievance.name} *</label>
                  <input className="form-input" type="text" value={form.applicant_name} onChange={e => update('applicant_name', e.target.value)} placeholder="e.g., Laxmamma" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div className="form-group">
                    <label className="form-label">{t.grievance.phone}</label>
                    <input className="form-input" type="tel" value={form.applicant_phone} onChange={e => update('applicant_phone', e.target.value)} placeholder="9XXXXXXXXX" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t.grievance.age} *</label>
                    <input className="form-input" type="number" value={form.applicant_age} onChange={e => update('applicant_age', e.target.value)} placeholder="65" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t.grievance.district} *</label>
                  <select className="form-select" value={form.district} onChange={e => update('district', e.target.value)}>
                    <option value="">{t.common.select_district}</option>
                    {DISTRICTS.map(d => <option key={d} value={d}>{t.districts[d] || d}</option>)}
                  </select>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" className="wizard-form-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="form-group">
                  <label className="form-label">{t.grievance.complaint_type} *</label>
                  <select className="form-select" value={form.complaint_type} onChange={e => update('complaint_type', e.target.value)}>
                    <option value="">{t.common.select_type}</option>
                    {COMPLAINT_TYPES.map(ct => (
                      <option key={ct} value={ct}>{t.grievance.types[ct]}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t.grievance.scheme}</label>
                  <select className="form-select" value={form.scheme_id} onChange={e => update('scheme_id', e.target.value)}>
                    <option value="">{t.common.select_scheme}</option>
                    {schemes.map(s => <option key={s.id} value={s.id}>{getSchemeName(s)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t.grievance.description}</label>
                  <textarea className="form-textarea" value={form.description} onChange={e => update('description', e.target.value)} placeholder={t.common.describe_placeholder} rows={4} />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" className="wizard-form-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 'var(--space-lg)' }}>
                  {t.common.review_title}
                </h3>
                <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                  {[
                    [t.grievance.name, form.applicant_name],
                    [t.grievance.phone, form.applicant_phone || '—'],
                    [t.grievance.age, form.applicant_age],
                    [t.grievance.district, t.districts[form.district] || form.district],
                    [t.grievance.complaint_type, t.grievance.types[form.complaint_type] || form.complaint_type],
                    [t.grievance.scheme, schemes.find(s => s.id == form.scheme_id)?.name ? getSchemeName(schemes.find(s => s.id == form.scheme_id)) : '—'],
                    [t.grievance.description, form.description || '—'],
                  ].map(([label, value], i) => (
                    <div key={i} style={{ display: 'flex', padding: '10px 0', borderBottom: '1px solid var(--border-glass)' }}>
                      <span style={{ width: 160, flexShrink: 0, fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
                      <span style={{ fontSize: '0.9rem' }}>{value}</span>
                    </div>
                  ))}
                </div>
                {parseInt(form.applicant_age) >= 65 && (
                  <div style={{ marginTop: 'var(--space-lg)', padding: '12px 16px', background: 'var(--color-danger-soft)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <AlertTriangle size={16} style={{ color: 'var(--color-danger)' }} />
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-danger)', fontWeight: 600 }}>
                      {t.common.priority_critical_msg}
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="wizard-actions">
            <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)} disabled={step === 0} style={{ visibility: step === 0 ? 'hidden' : 'visible' }}>
              ← {t.common.back}
            </button>
            {step < 2 ? (
              <button className="btn btn-primary" onClick={() => setStep(s => s + 1)} disabled={!canNext()}>
                {t.common.next} →
              </button>
            ) : (
              <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={submitting}>
                {submitting ? t.common.submitting : t.grievance.submit}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
