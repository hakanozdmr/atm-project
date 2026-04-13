import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import adminService from '../../services/adminService';
import './Admin.css';

const CustomerList = ({ todayOnly = false }) => {
  const [customers, setCustomers]     = useState([]);
  const [page, setPage]               = useState(0);
  const [totalPages, setTotalPages]   = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading]         = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const location = useLocation();

  const fetchCustomers = useCallback(async (currentPage) => {
    setLoading(true);
    try {
      if (todayOnly) {
        const res = await adminService.getTodayLogins();
        setCustomers(res.data.data || []);
        setTotalElements(res.data.data?.length || 0);
        setTotalPages(1);
      } else if (searchQuery) {
        const res = await adminService.searchCustomers(searchQuery);
        setCustomers(res.data.data || []);
        setTotalElements(res.data.data?.length || 0);
        setTotalPages(1);
      } else {
        const res = await adminService.getAllCustomers(currentPage, 10);
        const data = res.data.data;
        setCustomers(data.content || []);
        setTotalPages(data.totalPages);
        setTotalElements(data.totalElements);
      }
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [todayOnly, searchQuery]);

  useEffect(() => { fetchCustomers(page); }, [page, fetchCustomers]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    fetchCustomers(0);
  };

  const handleToggleBlock = async (customerId) => {
    setActionLoading(customerId);
    try {
      await adminService.toggleBlock(customerId);
      fetchCustomers(page); // Refresh list
    } catch {
      alert('İşlem başarısız oldu.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (d) => {
    if (!d) return 'Henüz giriş yapmadı';
    return new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>
            {todayOnly ? '📅 Bugünkü Girişler' : '👥 Müşteri Listesi'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {totalElements} müşteri {todayOnly ? 'bugün giriş yaptı' : 'kayıtlı'}
          </p>
        </div>

        {!todayOnly && (
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Ad, soyad veya kullanıcı adı..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ width: '260px' }}
            />
            <button type="submit" className="btn-atm btn-primary">Ara</button>
            {searchQuery && (
              <button type="button" className="btn-atm btn-outline"
                onClick={() => { setSearchQuery(''); setPage(0); }}>
                Temizle
              </button>
            )}
          </form>
        )}
      </div>

      <div className="atm-card">
        {loading ? (
          <div className="spinner" />
        ) : customers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '3rem' }}>👤</span>
            <p style={{ marginTop: '0.75rem' }}>Müşteri bulunamadı.</p>
          </div>
        ) : (
          <table className="atm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Ad Soyad</th>
                <th>Kullanıcı Adı / E-posta</th>
                <th>Hesap No</th>
                <th>Bakiye</th>
                <th>Son Giriş</th>
                <th>Durum</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, idx) => (
                <tr key={c.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {!searchQuery && !todayOnly ? page * 10 + idx + 1 : idx + 1}
                  </td>
                  <td>
                    <Link to={`/admin/customers/${c.id}`}
                      style={{ color: 'var(--text-primary)', textDecoration: 'none', fontWeight: 500 }}>
                      {c.firstName} {c.lastName}
                    </Link>
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>
                    <div>@{c.username}</div>
                    <div style={{ color: 'var(--text-muted)' }}>{c.email}</div>
                  </td>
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
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <Link to={`/admin/customers/${c.id}`}
                        className="btn-atm btn-outline"
                        style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}>
                        Detay
                      </Link>
                      <button
                        className={`btn-atm ${c.blocked ? 'btn-success' : 'btn-primary'}`}
                        style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                        onClick={() => handleToggleBlock(c.id)}
                        disabled={actionLoading === c.id}
                      >
                        {actionLoading === c.id ? '...' : c.blocked ? 'Aktif Et' : 'Bloke'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {totalPages > 1 && !searchQuery && !todayOnly && (
          <div className="pagination">
            <button onClick={() => setPage(0)} disabled={page === 0}>«</button>
            <button onClick={() => setPage(p => p - 1)} disabled={page === 0}>‹</button>
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              const pn = Math.max(0, Math.min(page - 2, totalPages - 5)) + i;
              return (
                <button key={pn} className={page === pn ? 'active' : ''} onClick={() => setPage(pn)}>
                  {pn + 1}
                </button>
              );
            })}
            <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>›</button>
            <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}>»</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerList;
