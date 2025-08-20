import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllProjects, createProject, deleteProject, removeEmployee } from '../services/projectService';

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [username, setUsername] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    status: 'NEW'
  });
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
      setUserRole(payload.role);
      setUsername(payload.sub);
    } catch (e) {
      console.error('Token çözümleme hatası:', e);
      navigate('/');
      return;
    }

    fetchProjects();
  }, [navigate]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await getAllProjects();
      
      if (res && res.data) {
        if (Array.isArray(res.data)) {
          setProjects(res.data);
        } else if (res.data.data && Array.isArray(res.data.data)) {
          setProjects(res.data.data);
        } else {
          console.error("API'den gelen veri geçerli bir proje listesi değil:", res.data);
          setProjects([]);
        }
      }
    } catch (err) {
      console.error("Projeler listesi yüklenirken hata oluştu:", err);
      setError("Projeler yüklenirken bir hata oluştu. Lütfen tekrar deneyin.");
      
      if (err.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();

    if (!newProject.name || !newProject.description) {
      alert('Lütfen tüm alanları doldurun!');
      return;
    }

    try {
      console.log("Gönderilen proje verisi:", newProject);

      await createProject(newProject);
      alert('Proje başarıyla eklendi!');
      setNewProject({ name: '', description: '', status: 'NEW' });
      fetchProjects(); 
      setShowAddForm(false);
    } catch (error) {
      console.error('Proje ekleme hatası:', error);

      if (error.response?.status === 400) {
        alert('Geçersiz veri gönderildi. Lütfen bilgileri kontrol edin!');
      } else {
        alert('Proje eklenirken hata oluştu!');
      }
    }
  };

  const handleDeleteProject = async (id, projectName) => {
    if (window.confirm(`${projectName} adlı projeyi silmek istediğinize emin misiniz?`)) {
      try {
        await deleteProject(Number(id)); // ID'yi sayıya çevir
        alert('Proje başarıyla silindi!');
        fetchProjects(); 
      } catch (error) {
        console.error('Proje silme hatası:', error);
        if (error.response?.status === 403) {
          alert('Bu işlemi yapma yetkiniz yok!');
        } else if (error.response?.status === 400) {
          alert('Geçersiz silme isteği. Lütfen bilgileri kontrol edin!');
        } else {
          alert('Proje silinirken hata oluştu!');
        }
      }
    }
  };

  const handleRemoveEmployee = async (projectId, employeeId, employeeName, projectName) => {
    if (window.confirm(`${employeeName} adlı çalışanı ${projectName} projesinden çıkarmak istediğinize emin misiniz?`)) {
      try {
        await removeEmployee(Number(projectId), Number(employeeId));
        alert('Çalışan projeden başarıyla çıkarıldı!');
        fetchProjects(); // Listeyi yenile
      } catch (error) {
        console.error('Çalışan çıkarma hatası:', error);
        if (error.response?.status === 403) {
          alert('Bu işlemi yapma yetkiniz yok!');
        } else if (error.response?.status === 404) {
          alert('Çalışan veya proje bulunamadı!');
        } else if (error.response?.status === 400) {
          alert('Geçersiz çıkarma isteği. Lütfen bilgileri kontrol edin!');
        } else {
          alert('Çalışan çıkarılırken hata oluştu!');
        }
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'NEW': return 'new';
      case 'COMPLETED': return 'completed'; 
      default: return 'new'; 
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'NEW': return 'Yeni';
      case 'COMPLETED': return 'Tamamlandı';
      default: return status;
    }
  };

  const renderEmployeeNames = (employees, projectId, projectName) => {
    if (!employees || employees.length === 0) {
      return (
        <div className="employees-section">
          <div className="employees-label">Çalışanlar:</div>
          <div className="no-employees">Henüz çalışan atanmamış</div>
        </div>
      );
    }

    return (
      <div className="employees-section">
        <div className="employees-label">Çalışanlar:</div>
        <div className="employees-list">
          {employees.map((employee, index) => (
            <div key={employee.id || index} className="employee-tag">
              <span>{employee.name} ({employee.role})</span>
              {userRole === 'MANAGER' && (
                <button
                  className="remove-btn"
                  onClick={() => handleRemoveEmployee(projectId, employee.id, employee.name, projectName)}
                  title={`${employee.name} adlı çalışanı projeden çıkar`}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="main-content">
          <div className="loading">Projeler yükleniyor...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app-container">
        <div className="main-content">
          <div className="error">
            {error}
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Tekrar Dene
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return ( 
    <div className="app-container">
      <div className="main-content fade-in">
        <h2>
          {userRole === 'MANAGER' ? 'Tüm Projeler' : 'Atandığım Projeler'}
        </h2>
        
        {/* Kullanıcı bilgisi */}
        <div className="user-info-card">
          <strong>Hoş geldiniz!</strong> {username} ({userRole})
          {userRole === 'EMPLOYEE' && (
            <div className="role-info">
              <small>Sadece size atanmış projeleri görüyorsunuz</small>
            </div>
          )}
        </div>

        {/* Navigasyon butonları */}
        <div className="nav-buttons">
          <button className="btn btn-secondary" onClick={() => navigate('/employees')}>
            Çalışanları Görüntüle
          </button>
          
          {userRole === 'MANAGER' && (
            <>
              <button className="btn btn-secondary" onClick={() => navigate('/assign')}>
                Çalışan Ata
              </button>
              <button 
                className={`btn ${showAddForm ? 'btn-danger' : 'btn-success'}`}
                onClick={() => setShowAddForm(!showAddForm)}
              >
                {showAddForm ? 'İptal' : 'Yeni Proje Ekle'}
              </button>
            </>
          )}
        </div>

        {/* Proje ekleme formu - Sadece MANAGER için */}
        {userRole === 'MANAGER' && showAddForm && (
          <div className="form-container">
            <h3>Yeni Proje Ekle</h3>
            <form onSubmit={handleAddProject}>
              <div className="form-row">
                <div className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Proje Adı"
                    value={newProject.name}
                    onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <textarea
                    className="form-control"
                    placeholder="Proje Açıklaması"
                    value={newProject.description}
                    onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <select
                    className="form-control"
                    value={newProject.status}
                    onChange={(e) => setNewProject({...newProject, status: e.target.value})}
                  >
                    <option value="NEW">Yeni</option>
                    <option value="COMPLETED">Tamamlandı</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Proje Ekle
              </button>
            </form>
          </div>
        )}

        {/* İstatistik kartı */}
        <div className="stats-card">
          <div className="stats-number">{projects.length}</div>
          <div className="stats-label">
            {userRole === 'MANAGER' ? 'Toplam Proje' : 'Atandığım Proje'}
          </div>
        </div>
        
        {/* Proje listesi */}
        {projects.length > 0 ? (
          <div className="grid">
            {projects.map(project => (
              <div key={project.id} className="project-card">
                <div className="project-header">
                  <div>
                    <h4 className="project-title">{project.name}</h4>
                    <p className="project-description">{project.description || 'Açıklama yok'}</p>
                    <div className="project-meta">
                      <span className={`project-status ${getStatusColor(project.status)}`}>
                        {getStatusText(project.status)}
                      </span>
                      <span className="employee-count">
                        Çalışan Sayısı: {project.employees ? project.employees.length : 0}
                      </span>
                    </div>
                  </div>
                  {userRole === 'MANAGER' && (
                    <button 
                      className="btn btn-danger btn-small"
                      onClick={() => handleDeleteProject(project.id, project.name)}
                    >
                      Sil
                    </button>
                  )}
                </div>
                
                {/* Çalışan isimlerini göster */}
                {renderEmployeeNames(project.employees, project.id, project.name)}
              </div>
            ))}
          </div>
        ) : (
          <div className="card">
            <div className="card-content">
              <p>
                {userRole === 'MANAGER' 
                  ? 'Henüz hiç proje oluşturulmamış.' 
                  : 'Size henüz proje atanmamış.'
                }
              </p>
            </div>
          </div>
        )}
        
        {/* Çıkış butonu */}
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

export default ProjectList;