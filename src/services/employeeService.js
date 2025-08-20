import api from './api';

// Tüm çalışanları getir
export const getAllEmployees = () => api.get('/employees');

// ID ile çalışan getir
export const getEmployeeById = (id) => api.get(`/employees/${id}`);

// Yeni çalışan ekle
export const createEmployee = (employee) => api.post('/employees', employee);

// Çalışan güncelle
export const updateEmployee = (id, employee) => api.put(`/employees/${id}`, employee);

// Çalışan sil
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);