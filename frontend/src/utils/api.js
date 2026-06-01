const API_BASE = 'http://localhost:8001/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

// Schemes
export const getSchemes = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/schemes${qs ? '?' + qs : ''}`);
};

export const getScheme = (id) => request(`/schemes/${id}`);

export const checkEligibility = (params) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/schemes/eligibility-check?${qs}`);
};

// Grievances
export const fileGrievance = (data) =>
  request('/grievances', { method: 'POST', body: JSON.stringify(data) });

export const getGrievance = (trackingId) => request(`/grievances/${trackingId}`);

export const getGrievances = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/grievances${qs ? '?' + qs : ''}`);
};

export const updateGrievanceStatus = (trackingId, data) =>
  request(`/grievances/${trackingId}/status`, { method: 'PATCH', body: JSON.stringify(data) });

// Analytics
export const getOverview = () => request('/analytics/overview');
export const getExclusions = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request(`/analytics/exclusions${qs ? '?' + qs : ''}`);
};
export const getGrievanceStats = () => request('/analytics/grievance-stats');
export const getTrends = () => request('/analytics/trends');
export const getDistrictHeatmap = () => request('/analytics/district-heatmap');
export const getLiveIndicators = () => request('/analytics/live-indicators');
export const getDataSources = () => request('/analytics/data-sources');
