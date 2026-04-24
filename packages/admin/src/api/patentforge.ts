import axios from 'axios';

const api = axios.create({ baseURL: '/api/v1' });

export const PatentForgeApi = {
  listPatents: () => api.get('/patent').then(r => r.data),
  getPatent: (id: string) => api.get(`/patent/${id}`).then(r => r.data),
  generatePatent: (payload: any) => api.post('/patent/generate', payload).then(r => r.data),
  refinePatent: (id: string, payload: any) => api.put(`/patent/${id}/refine`, payload).then(r => r.data),
  exportPatent: (id: string, payload: any) => api.post(`/patent/${id}/export`, payload).then(r => r.data),
  getWarnings: (id: string) => api.get(`/patent/${id}/warnings`).then(r => r.data),
  listJobs: () => api.get('/jobs').then(r => r.data),
  getJob: (jobId: string) => api.get(`/job/${jobId}`).then(r => r.data),
};
