import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllEmployees } from '../services/employeeService';
import { getAllProjects, assignEmployee } from '../services/projectService';

const AssignEmployee = () => {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Token kontrolü
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Lütfen önce giriş yapın');
      navigate('/');
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const role = payload.role;
      setUserRole(role);
      
      console.log('Kullanıcı rolü:', role);
      
      // Eğer kullanıcı EMPLOYEE ise bu sayfaya erişimi engeller
      if (role !== 'MANAGER') {
        alert('Bu işlemi sadece yöneticiler yapabilir!');
        navigate('/employees');
        return;
      }
    } catch (e) {
      console.error('Token çözümleme hatası:', e);
      navigate('/');
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        const [projectsRes, employeesRes] = await Promise.all([
          getAllProjects(),
          getAllEmployees()
        ]);
        
        setProjects(projectsRes.data || []);
        setEmployees(employeesRes.data || []);
      } catch (error) {
        console.error('Veri yükleme hatası:', error);
        if (error.response?.status === 403) {
          alert('Bu işlemi yapma yetkiniz yok!');
          navigate('/employees');
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const handleAssign = async () => {
    if (!selectedProject || !selectedEmployee) {
      alert("Lütfen proje ve çalışan seçin!");
      return;
    }

    try {
      await assignEmployee(selectedProject, selectedEmployee);
      alert("Atama başarılı!");
      setSelectedProject(null);
      setSelectedEmployee(null);
      
      // Projeleri yenile
      const projectsRes = await getAllProjects();
      setProjects(projectsRes.data || []);
    } catch (error) {
      console.error('Atama hatası:', error);
      if (error.response?.status === 403) {
        alert('Bu işlemi yapma yetkiniz yok!');
      } else {
        alert('Atama sırasında hata oluştu!');
      }
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="main-content">
          <div className="loading">Yükleniyor...</div>
        </div>
      </div>
    );
  }

  // EMPLOYEE kullanıcıları için erişim engeli
  if (userRole !== 'MANAGER') {
    return (
      <div className="app-container">
        <div className="main-content">
          <div className="error">
            <h2>Erişim Engellendi</h2>
            <p>Bu sayfaya sadece yöneticiler erişebilir.</p>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/employees')}
            >
              Çalışanlara Dön
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="main-content assign-container fade-in">
        <h2>Çalışan Ata (Sadece Yöneticiler)</h2>
        
        <div className="nav-buttons">
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/employees')}
          >
            Çalışanları Görüntüle
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/projects')}
          >
            Projeleri Görüntüle
          </button>
        </div>

        <div className="assign-form">
          <div className="select-group">
            <label className="select-label">Proje Seç:</label>
            <select 
              className="form-control"
              value={selectedProject || ''} 
              onChange={e => setSelectedProject(e.target.value)}
            >
              <option value="">Proje Seç</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.status})
                </option>
              ))}
            </select>
          </div>

          <div className="select-group">
            <label className="select-label">Çalışan Seç:</label>
            <select 
              className="form-control"
              value={selectedEmployee || ''} 
              onChange={e => setSelectedEmployee(e.target.value)}
            >
              <option value="">Çalışan Seç</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>
                  {e.name} - {e.role}
                </option>
              ))}
            </select>
          </div>

          <button 
            className={`btn assign-button ${(!selectedProject || !selectedEmployee) ? 'btn-secondary' : 'btn-primary'}`}
            onClick={handleAssign}
            disabled={!selectedProject || !selectedEmployee}
          >
            Ata
          </button>
        </div>

        <div className="logout-section">
          <button 
            className="btn btn-danger"
            onClick={() => {
              localStorage.removeItem('token');
              navigate('/');
            }}
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignEmployee;