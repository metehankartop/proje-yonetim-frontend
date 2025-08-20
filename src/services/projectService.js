import api from './api';

// Tüm projeleri getir
export const getAllProjects = () => api.get('/projects');

// ID ile proje getir
export const getProjectById = (id) => api.get(`/projects/${id}`);

// Yeni proje oluştur
export const createProject = (project) => api.post('/projects', project);

// Proje güncelle
export const updateProject = (id, project) => api.put(`/projects/${id}`, project);

// Proje sil
export const deleteProject = (id) => api.delete(`/projects/${id}`);

// Çalışan atama
export const assignEmployee = (projectId, employeeId) => 
  api.post(`/projects/${projectId}/employees/${employeeId}`);

// Çalışan çıkarma
export const removeEmployee = (projectId, employeeId) => 
  api.delete(`/projects/${projectId}/employees/${employeeId}`);