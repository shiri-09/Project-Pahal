import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart,
} from 'recharts';
import { getDistrictHeatmap, getTrends, getGrievanceStats, getExclusions } from '../utils/api';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#a855f7', '#ef4444', '#06b6d4', '#ec4899', '#eab308'];
const DEMO_COLORS = { elderly: '#f59e0b', women: '#ec4899', disabled: '#3b82f6', tribal: '#10b981', migrant: '#a855f7' };

export default function BiasAnalytics({ t, lang }) {
  const [heatmap, setHeatmap] = useState([]);
  const [trends, setTrends] = useState([]);
  const [grievanceStats, setGrievanceStats] = useState(null);
  const [demoData, setDemoData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getDistrictHeatmap(),
      getTrends(),
      getGrievanceStats(),
      getExclusions(),
    ]).then(([h, tr, gs, ex]) => {
      setHeatmap(h);
      setTrends(tr.map(t => ({ ...t, exclusion_pct: (t.exclusion_rate * 100).toFixed(1) })));
      setGrievanceStats(gs);

      // Aggregate exclusion data by demographic
      const demoMap = {};
      ex.forEach(item => {
        if (!demoMap[item.demographic_group]) {
          demoMap[item.demographic_group] = { group: item.demographic_group, totalApps: 0, totalRej: 0 };
        }
        demoMap[item.demographic_group].totalApps += item.total_applications;
        demoMap[item.demographic_group].totalRej += item.rejections;
      });
      setDemoData(Object.values(demoMap).map(d => ({
        ...d,
        exclusion_rate: ((d.totalRej / d.totalApps) * 100).toFixed(1),
      })));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  const heatClass = (rate) => {
    if (rate >= 0.3) return 'heat-critical';
    if (rate >= 0.2) return 'heat-high';
    if (rate >= 0.1) return 'heat-medium';
    return 'heat-low';
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>{t.analytics.title}</h2>
        <p>{t.analytics.subtitle}</p>
      </div>

      {/* District Heatmap Table */}
      <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={{ marginBottom: 'var(--space-xl)', overflow: 'auto' }}>
        <h3>
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="3" height="9"/><rect x="14" y="7" width="3" height="5"/></svg>
          {t.analytics.district_heatmap}
        </h3>
        <table className="heatmap-table">
          <thead>
            <tr>
              <th>{t.analytics.district}</th>
              <th>{t.analytics.applications}</th>
              <th>{t.analytics.rejections}</th>
              <th>{t.analytics.exclusion_rate}</th>
              <th>{t.analytics.vulnerability}</th>
            </tr>
          </thead>
          <tbody>
            {heatmap
              .sort((a, b) => b.exclusion_rate - a.exclusion_rate)
              .map((row, i) => (
                <motion.tr key={row.district} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                  <td style={{ fontWeight: 600 }}>{t.districts[row.district] || row.district}</td>
                  <td>{row.applications.toLocaleString()}</td>
                  <td>{row.rejections.toLocaleString()}</td>
                  <td>
                    <span className={`heat-cell ${heatClass(row.exclusion_rate)}`}>
                      {(row.exclusion_rate * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: 'rgba(0,0,0,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ width: `${row.vulnerability_score * 100}%`, height: '100%', background: row.vulnerability_score > 0.6 ? 'var(--color-danger)' : row.vulnerability_score > 0.3 ? 'var(--color-warning)' : 'var(--color-success)', borderRadius: 3, transition: 'width 1s ease' }} />
                      </div>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, minWidth: 36 }}>
                        {(row.vulnerability_score * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                </motion.tr>
              ))}
          </tbody>
        </table>
      </motion.div>

      {/* Charts Row */}
      <div className="charts-grid">
        {/* Exclusion Trends */}
        <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <h3>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            {t.analytics.exclusion_trends}
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="gradApp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradRej" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend formatter={(value) => value === 'applications' ? t.analytics.applications : t.analytics.rejections} />
              <Area type="monotone" dataKey="applications" name="applications" stroke="#3b82f6" fill="url(#gradApp)" strokeWidth={2} />
              <Area type="monotone" dataKey="rejections" name="rejections" stroke="#ef4444" fill="url(#gradRej)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Grievance by Type */}
        <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <h3>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-9-9"/><path d="M21 3v9h-9"/></svg>
            {t.analytics.grievance_by_type}
          </h3>
          {grievanceStats && (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={grievanceStats.by_type}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  label={({ type, percent }) => `${t.grievance.types[type] || type} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {grievanceStats.by_type.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, t.grievance.types[name] || name]} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Demographic Disparity */}
        <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <h3>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            {t.analytics.demographic_disparity}
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={demoData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 'auto']} />
              <YAxis type="category" dataKey="group" width={110} tickFormatter={(g) => t.demographics[g] || g} />
              <Tooltip formatter={(v) => [`${v}%`, t.analytics.exclusion_rate]} labelFormatter={(g) => t.demographics[g] || g} />
              <Bar dataKey="exclusion_rate" name={t.analytics.exclusion_rate} radius={[0, 6, 6, 0]} barSize={24}>
                {demoData.map((entry, i) => (
                  <Cell key={i} fill={DEMO_COLORS[entry.group] || COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Grievance by Status */}
        <motion.div className="chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <h3>
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
            {t.analytics.grievance_by_status}
          </h3>
          {grievanceStats && (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={grievanceStats.by_status}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" tickFormatter={(s) => t.status[s] || s} />
                <YAxis />
                <Tooltip formatter={(value, name, item) => [value, t.status[item.payload.status] || item.payload.status]} />
                <Bar dataKey="count" name={t.nav.grievances} radius={[6, 6, 0, 0]} barSize={40}>
                  {grievanceStats.by_status.map((entry, i) => {
                    const statusColors = { filed: '#3b82f6', acknowledged: '#f59e0b', investigating: '#a855f7', resolved: '#10b981', escalated: '#ef4444' };
                    return <Cell key={i} fill={statusColors[entry.status] || COLORS[i]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>
    </div>
  );
}
