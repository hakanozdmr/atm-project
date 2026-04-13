import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import adminService from '../../services/adminService';
import './Admin.css';

const CustomerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer]         = useState(null);
  const [loading, setLoading]           = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage]           = useState('');

  const fetchCustomer = async () => {
    try {
      const res = await adminService.getCustomerDetail(id);
      setCustomer(res.data.data);
    } catch {
      navigate('/admin/customers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCustomer(); }, [id]);

  const handleToggleBlock = async () => {
    setActionLoading(true);
    try {
      const res = await adminService.toggleBlock(id);
      setCustomer(res.data.data);
      setMessage(res.data.message);
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setMessage('İşlem başarısız oldu.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '-';
    return new Date(d).toLocaleString('tr-TR', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  if (loading) return <div className="page-container"><div className="spinner" /></div>;
  if (!customer) return null;

  return (
    <div className="page-container" style={{ maxWidth: '800px' }}>
      <button className="btn-atm btn-outline" onClick={() => navigate(-1)}
        style={{ marginBottom: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
        ← Geri
      </button>

      {message && (
        <div className="alert alert-success" style={{ marginBottom: '1.25rem' }}>✅ {message}</div>
      )}

      {/* Customer Header */}
      <div className="customer-detail-header">
        <div className="customer-avatar">
          {customer.firstName?.[0]}{customer.lastName?.[0]}
        </div>
        <div className="customer-header-info">
          <h1>{customer.firstName} {customer.lastName}</h1>
          <p>@{customer.username} • {customer.email}</p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span className={`badge ${customer.blocked ? 'badge-danger' : 'badge-success'}`}>
              {customer.blocked ? '🔒 Bloke' : '✅ Aktif'}
            </span>
            <span className="badge badge-info">👤 Müşteri</span>
          </div>
        </div>
        <button
          className={`btn-atm ${customer.blocked ? 'btn-success' : 'btn-primary'}`}
          onClick={handleToggleBlock}
          disabled={actionLoading}
        >
          {actionLoading ? '⏳...' : customer.blocked ? '🔓 Bloke Kaldır' : '🔒 Bloke Et'}
        </button>
      </div>

      {/* Info Grid */}
      <div className="grid-2" style={{ marginTop: '1.5rem', gap: '1rem' }}>
        <div className="atm-card">
          <h3 className="section-title">Kişisel Bilgiler</h3>
          <div className="info-list">
            <div className="info-row"><span>Ad Soyad</span><span>{customer.firstName} {customer.lastName}</span></div>
            <div className="info-row"><span>Kullanıcı Adı</span><span>@{customer.username}</span></div>
            <div className="info-row"><span>E-posta</span><span>{customer.email}</span></div>
            <div className="info-row"><span>Telefon</span><span>{customer.phoneNumber || '-'}</span></div>
            <div className="info-row"><span>Kayıt Tarihi</span><span>{formatDate(customer.createdAt)}</span></div>
            <div className="info-row"><span>Son Giriş</span><span>{formatDate(customer.lastLoginDate)}</span></div>
          </div>
        </div>

        <div className="atm-card">
          <h3 className="section-title">Hesap Bilgileri</h3>
          <div className="info-list">
            <div className="info-row">
              <span>Hesap No</span>
              <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{customer.accountNumber}</span>
            </div>
            <div className="info-row">
              <span>Bakiye</span>
              <span style={{ color: 'var(--accent-green)', fontFamily: 'Orbitron, monospace', fontWeight: 700, fontSize: '1.1rem' }}>
                ₺{parseFloat(customer.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="info-row">
              <span>Hesap Durumu</span>
              <span className={`badge ${customer.accountStatus === 'Aktif' ? 'badge-success' : 'badge-danger'}`}>
                {customer.accountStatus}
              </span>
            </div>
            <div className="info-row">
              <span>Kullanıcı Durumu</span>
              <span className={`badge ${customer.blocked ? 'badge-danger' : 'badge-success'}`}>
                {customer.blocked ? 'Bloke' : 'Aktif'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetail;
