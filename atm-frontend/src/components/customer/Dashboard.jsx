import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import transactionService from '../../services/transactionService';
import './Customer.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile]     = useState(null);
  const [recent, setRecent]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, txRes] = await Promise.all([
          transactionService.getProfile(),
          transactionService.getTransactionHistory(0, 5),
        ]);
        setProfile(profileRes.data.data);
        setRecent(txRes.data.data.content || []);
      } catch {
        setError('Veriler yüklenirken hata oluştu.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="page-container"><div className="spinner" /></div>;

  const txTypeIcon = (type) => {
    const map = { DEPOSIT: '⬆️', WITHDRAWAL: '⬇️', TRANSFER: '↗️' };
    return map[type] || '💳';
  };

  const txTypeClass = (type) => {
    const map = { DEPOSIT: 'tx-deposit', WITHDRAWAL: 'tx-withdrawal', TRANSFER: 'tx-transfer' };
    return map[type] || '';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="page-container">
      {/* Greeting */}
      <div className="greeting-banner">
        <div>
          <h1 className="greeting-title">Merhaba, {profile?.firstName || user?.fullName} 👋</h1>
          <p className="greeting-sub">Hesabınıza güvenli erişim sağlandı.</p>
        </div>
        <div className="account-chip">
          <span className="account-label">Hesap No</span>
          <span className="account-number">{profile?.accountNumber}</span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Balance Card */}
      <div className="balance-card">
        <div className="balance-label">Mevcut Bakiye</div>
        <div className="balance-amount">
          ₺ {parseFloat(profile?.balance || 0).toLocaleString('tr-TR', {
            minimumFractionDigits: 2, maximumFractionDigits: 2
          })}
        </div>
        <div className="balance-status">
          <span className={`badge ${profile?.accountStatus === 'Aktif' ? 'badge-success' : 'badge-danger'}`}>
            {profile?.accountStatus}
          </span>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="quick-actions">
        <Link to="/deposit" className="action-card">
          <div className="action-icon deposit-icon">⬆️</div>
          <div className="action-label">Para Yatır</div>
        </Link>
        <Link to="/withdraw" className="action-card">
          <div className="action-icon withdraw-icon">⬇️</div>
          <div className="action-label">Para Çek</div>
        </Link>
        <Link to="/transfer" className="action-card">
          <div className="action-icon transfer-icon">↗️</div>
          <div className="action-label">Havale</div>
        </Link>
        <Link to="/transactions" className="action-card">
          <div className="action-icon history-icon">📋</div>
          <div className="action-label">Geçmiş</div>
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="atm-card" style={{ marginTop: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 className="section-title" style={{ margin: 0 }}>Son İşlemler</h3>
          <Link to="/transactions" style={{ color: 'var(--accent-red)', fontSize: '0.875rem', textDecoration: 'none' }}>
            Tümünü Gör →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="empty-state">
            <span>📭</span>
            <p>Henüz işlem geçmişiniz bulunmuyor.</p>
          </div>
        ) : (
          <table className="atm-table">
            <thead>
              <tr>
                <th>İşlem</th>
                <th>Açıklama</th>
                <th>Tutar</th>
                <th>Sonraki Bakiye</th>
                <th>Tarih</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(tx => (
                <tr key={tx.id}>
                  <td>
                    <span className={txTypeClass(tx.transactionType)}>
                      {txTypeIcon(tx.transactionType)} {tx.transactionTypeDescription}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)', maxWidth: '180px' }}>
                    {tx.description}
                  </td>
                  <td className={txTypeClass(tx.transactionType)} style={{ fontWeight: 600 }}>
                    {tx.transactionType === 'WITHDRAWAL' || tx.transactionType === 'TRANSFER' ? '-' : '+'}
                    ₺{parseFloat(tx.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    ₺{parseFloat(tx.balanceAfter).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {formatDate(tx.createdAt)}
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

export default Dashboard;
