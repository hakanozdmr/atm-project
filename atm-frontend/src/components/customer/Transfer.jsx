import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import transactionService from '../../services/transactionService';
import './Customer.css';

const Transfer = () => {
  const [form, setForm]        = useState({ targetAccountNumber: '', amount: '' });
  const [balance, setBalance]  = useState(null);
  const [loading, setLoading]  = useState(false);
  const [result, setResult]    = useState(null);
  const [error, setError]      = useState('');

  useEffect(() => {
    transactionService.getProfile()
      .then(res => setBalance(res.data.data.balance))
      .catch(() => {});
  }, [result]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = parseFloat(form.amount);

    if (!form.targetAccountNumber) {
      setError('Hedef hesap numarası boş olamaz.');
      return;
    }
    if (!form.amount || isNaN(parsed) || parsed < 1) {
      setError('Lütfen geçerli bir tutar girin (minimum 1 TL).');
      return;
    }
    if (balance !== null && parsed > parseFloat(balance)) {
      setError(`Yetersiz bakiye. Bakiyeniz: ₺${parseFloat(balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await transactionService.transfer(form.targetAccountNumber, parsed);
      setResult({ success: true, transaction: res.data.data, targetAccount: form.targetAccountNumber });
      setForm({ targetAccountNumber: '', amount: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Havale işlemi başarısız.';
      setResult({ success: false, message: msg });
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="transaction-page">
        <div className="atm-card result-card">
          {result.success ? (
            <>
              <div className="result-icon">✅</div>
              <h2 style={{ color: 'var(--accent-green)' }}>Havale Başarılı!</h2>
              <div className="result-amount tx-transfer">
                ₺{parseFloat(result.transaction.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </div>
              <p className="result-detail">
                {result.targetAccount} hesabına gönderildi.<br />
                Kalan bakiye: ₺{parseFloat(result.transaction.balanceAfter).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </p>
            </>
          ) : (
            <>
              <div className="result-icon">❌</div>
              <h2 style={{ color: 'var(--accent-red)' }}>İşlem Başarısız</h2>
              <p className="result-detail">{result.message}</p>
            </>
          )}
          <div className="result-actions">
            <button className="btn-atm btn-warning" onClick={() => setResult(null)}>Yeni Havale</button>
            <Link to="/dashboard" className="btn-atm btn-outline">Ana Sayfa</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-page">
      <div className="transaction-header">
        <div className="transaction-icon">↗️</div>
        <h1 className="transaction-title">Havale</h1>
        <p className="transaction-subtitle">Başka hesaba para gönderin</p>
      </div>

      <div className="atm-card">
        {balance !== null && (
          <div className="current-balance-info">
            <span className="balance-info-label">Kullanılabilir Bakiye</span>
            <span className="balance-info-value">
              ₺{parseFloat(balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}

        {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Hedef Hesap Numarası</label>
            <input
              type="text"
              name="targetAccountNumber"
              className="form-input"
              placeholder="TR1234567890123456"
              value={form.targetAccountNumber}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tutar (TL)</label>
            <input
              type="number"
              name="amount"
              className="form-input"
              placeholder="0.00"
              value={form.amount}
              min="1"
              step="0.01"
              onChange={handleChange}
            />
          </div>

          <div className="alert alert-warning" style={{ marginBottom: '1.25rem' }}>
            <span>⚠️</span> Havale işlemleri geri alınamaz. Hesap numarasını kontrol edin.
          </div>

          <button type="submit" className="btn-atm btn-warning btn-full" disabled={loading}>
            {loading ? '⏳ Havale yapılıyor...' : '↗️ Havale Gönder'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1rem' }}>
          <Link to="/dashboard" style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            ← Geri Dön
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Transfer;
