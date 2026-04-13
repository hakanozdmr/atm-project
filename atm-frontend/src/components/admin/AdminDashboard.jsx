import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import adminService from '../../services/adminService';
import './Admin.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats]         = useState(null);
  const [todayLogins, setTodayLogins] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [customersRes, loginsRes] = await Promise.all([
          adminService.getAllCustomers(0, 5),
          adminService.getTodayLogins(),
        ]);
        const pagedData = customersRes.data.data;
        setStats({ totalCustomers: pagedData.totalElements });
        setTodayLogins(loginsRes.data.data || []);
      } catch {
        setStats({ totalCustomers: 0 });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (d) => {
    if (!d) return 'Henüz giriş yapmadı';
    return new Date(d).toLocaleString('tr-TR');
  };

  if (loading) return <div className="page-container"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div className="admin-greeting">
        <div>
          <h1>Banka Yönetim Paneli 👑</h1>
          <p>Hoş geldiniz, <strong>{user?.fullName}</strong></p>
        </div>
        <div className="admin-date">
          {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-value">{stats?.totalCustomers}</div>
          <div className="stat-label">Toplam Müşteri</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-value">{todayLogins.length}</div>
          <div className="stat-label">Bugün Giriş Yapan</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏦</div>
          <div className="stat-value">ATM</div>
          <div className="stat-label">Sistem Durumu: Aktif</div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <Link to="/admin/customers" className="admin-quick-card">
          <span className="admin-quick-icon">👥</span>
          <div>
            <div className="admin-quick-title">Müşteri Listesi</div>
            <div className="admin-quick-desc">Tüm müşterileri görüntüle ve yönet</div>
          </div>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
        </Link>

        <Link to="/admin/today-logins" className="admin-quick-card">
          <span className="admin-quick-icon">📊</span>
          <div>
            <div className="admin-quick-title">Bugünkü Girişler</div>
            <div className="admin-quick-desc">{todayLogins.length} müşteri bugün giriş yaptı</div>
          </div>
          <span style={{ color: 'var(--text-muted)' }}>→</span>
        </Link>
      </div>

      {/* Today's Logins Table */}
      <div className="atm-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 className="section-title" style={{ margin: 0 }}>Bugün Giriş Yapan Müşteriler</h3>
          <Link to="/admin/today-logins" style={{ color: 'var(--accent-red)', fontSize: '0.875rem', textDecoration: 'none' }}>
            Tümünü Gör →
          </Link>
        </div>

        {todayLogins.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '2rem' }}>📭</span>
            <p style={{ marginTop: '0.5rem' }}>Bugün henüz giriş yapan müşteri yok.</p>
          </div>
        ) : (
          <table className="atm-table">
            <thead>
              <tr>
                <th>Müşteri</th>
                <th>Kullanıcı Adı</th>
                <th>Hesap No</th>
                <th>Bakiye</th>
                <th>Son Giriş</th>
                <th>Durum</th>
              </tr>
            </thead>
            <tbody>
              {todayLogins.slice(0, 5).map(c => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/admin/customers/${c.id}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                      {c.firstName} {c.lastName}
                    </Link>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>@{c.username}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {c.accountNumber}
                  </td>
                  <td style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
                    ₺{parseFloat(c.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {formatDate(c.lastLoginDate)}
                  </td>
                  <td>
                    <span className={`badge ${c.blocked ? 'badge-danger' : 'badge-success'}`}>
                      {c.blocked ? 'Bloke' : 'Aktif'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
