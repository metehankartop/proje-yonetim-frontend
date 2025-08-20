import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllEmployees, createEmployee, deleteEmployee } from '../services/employeeService';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [username, setUsername] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'EMPLOYEE'
  });
  const navigate = useNavigate();

  useEffect(() => {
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

    fetchEmployees();
  }, [navigate]);

  // Arama fonksiyonu
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter(emp => {
        const name = emp.name || '';
        const username = emp.username || '';
        const role = emp.role || '';
        
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               username.toLowerCase().includes(searchTerm.toLowerCase()) ||
               role.toLowerCase().includes(searchTerm.toLowerCase());
      });
      setFilteredEmployees(filtered);
    }
  }, [searchTerm, employees]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await getAllEmployees();
      
      if (res && res.data) {
        if (Array.isArray(res.data)) {
          setEmployees(res.data);
        } else if (res.data.data && Array.isArray(res.data.data)) {
          setEmployees(res.data.data);
        } else {
          setEmployees([]);
        }
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error("Çalışanlar listesi yüklenirken hata oluştu:", error);
      setError("Çalışanlar yüklenirken bir hata oluştu.");
      
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();

    if (!newEmployee.name || !newEmployee.username || !newEmployee.email || !newEmployee.password) {
      alert('Lütfen tüm alanları doldurun!');
      return;
    }

    try {
      console.log("Gönderilen çalışan verisi:", newEmployee);  

      const res = await createEmployee(newEmployee);
      console.log("Backend cevabı:", res);

      alert('Çalışan başarıyla eklendi!');
      setNewEmployee({ name: '', username: '', email: '', password: '', role: 'EMPLOYEE' });
      setShowAddForm(false);
      fetchEmployees(); 
    } catch (error) {
      console.error('Çalışan ekleme hatası:', error);

      if (error.response) {
        console.error('Backend hatası:', error.response.data);

        if (error.response.status === 403) {
          alert('Bu işlemi yapma yetkiniz yok!');
        } else if (error.response.status === 400) {
          alert('Geçersiz veri gönderildi. Lütfen bilgileri kontrol edin!');
        } else {
          alert('Çalışan eklenirken hata oluştu!');
        }
      } else {
        alert('Sunucuya erişilemiyor!');
      }
    }
  };

  const handleDeleteEmployee = async (id, employeeName) => {
    if (window.confirm(`${employeeName} adlı çalışanı silmek istediğinize emin misiniz?`)) {
      try {
        await deleteEmployee(id);
        alert('Çalışan başarıyla silindi!');
        fetchEmployees(); 
      } catch (error) {
        console.error('Çalışan silme hatası:', error);
        if (error.response?.status === 403) {
          alert('Bu işlemi yapma yetkiniz yok!');
        } else if (error.response?.status === 400) {
          alert('Geçersiz silme isteği. Lütfen bilgileri kontrol edin!');
        } else {
          alert('Çalışan silinirken hata oluştu!');
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="main-content">
          <div className="loading">Çalışanlar yükleniyor...</div>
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
        <h2>Çalışanlar</h2>
        
        {/* Kullanıcı bilgisi */}
        <div className="user-info-card">
          <strong>Hoş geldiniz!</strong> {username} ({userRole})
        </div>
        
        {/* Navigasyon butonları */}
        <div className="nav-buttons">
          <button className="btn btn-secondary" onClick={() => navigate('/projects')}>
            Projeleri Görüntüle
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
                {showAddForm ? 'İptal' : 'Yeni Çalışan Ekle'}
              </button>
            </>
          )}
        </div>

        {/* Çalışan ekleme formu - Sadece MANAGER için */}
        {userRole === 'MANAGER' && showAddForm && (
          <div className="form-container">
            <h3>Yeni Çalışan Ekle</h3>
            <form onSubmit={handleAddEmployee}>
              <div className="form-row">
                <div className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Ad Soyad"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <input
                    className="form-control"
                    type="email"
                    placeholder="Email"
                    value={newEmployee.email}
                    onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Kullanıcı Adı"
                    value={newEmployee.username}
                    onChange={(e) => setNewEmployee({...newEmployee, username: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <input
                    className="form-control"
                    type="password"
                    placeholder="Şifre"
                    value={newEmployee.password}
                    onChange={(e) => setNewEmployee({...newEmployee, password: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <select
                    className="form-control"
                    value={newEmployee.role}
                    onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                  >
                    <option value="EMPLOYEE">Employee</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Çalışan Ekle
              </button>
            </form>
          </div>
        )}

        {/* İstatistik kartı */}
        <div className="stats-card">
          <div className="stats-number">{employees.length}</div>
          <div className="stats-label">Toplam Çalışan</div>
        </div>

        {/* Arama Motoru */}
        <div className="search-container">
          <div className="search-box">
            <input
              type="text"
              placeholder="Çalışan ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <button className="search-button">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          {searchTerm && (
            <div className="search-results-info">
              {filteredEmployees.length} çalışan bulundu
            </div>
          )}
        </div>

        {/* Çalışan listesi */}
        {filteredEmployees.length > 0 ? (
          <div className="grid">
            {filteredEmployees.map(emp => (
              <div key={emp.id} className="employee-card">
                <div className="employee-info">
                  <div>
                    <div className="employee-name">{emp.name}</div>
                    <div className="employee-username">{emp.username}</div>
                  </div>
                  <span className={`employee-role ${emp.role === 'MANAGER' ? 'manager' : 'employee'}`}>
                    {emp.role}
                  </span>
                </div>
                {userRole === 'MANAGER' && (
                  <button 
                    className="btn btn-danger btn-small"
                    onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                  >
                    Sil
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card">
            <div className="card-content">
              <p>{searchTerm ? 'Arama kriterlerine uygun çalışan bulunamadı' : 'Çalışan bulunamadı'}</p>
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

export default EmployeeList;