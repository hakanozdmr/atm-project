import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import transactionService from '../../services/transactionService';
import './Customer.css';

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000, 2000];

const Withdraw = () => {
  const [amount, setAmount]    = useState('');
  const [balance, setBalance]  = useState(null);
  const [loading, setLoading]  = useState(false);
  const [result, setResult]    = useState(null);
  const [error, setError]      = useState('');

  useEffect(() => {
    transactionService.getProfile()
      .then(res => setBalance(res.data.data.balance))
      .catch(() => {});
  }, [result]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed < 1) {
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
      const res = await transactionService.withdraw(parsed);
      setResult({ success: true, transaction: res.data.data });
      setAmount('');
    } catch (err) {
      const msg = err.response?.data?.message || 'İşlem başarısız oldu.';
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
              <h2 style={{ color: 'var(--accent-green)' }}>Para Çekme Başarılı!</h2>
              <div className="result-amount tx-withdrawal">
                -₺{parseFloat(result.transaction.amount).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
              </div>
              <p className="result-detail">Kalan bakiye: ₺{parseFloat(result.transaction.balanceAfter).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>
            </>
          ) : (
            <>
              <div className="result-icon">❌</div>
              <h2 style={{ color: 'var(--accent-red)' }}>İşlem Başarısız</h2>
              <p className="result-detail">{result.message}</p>
            </>
          )}
          <div className="result-actions">
            <button className="btn-atm btn-primary" onClick={() => setResult(null)}>Yeni İşlem</button>
            <Link to="/dashboard" className="btn-atm btn-outline">Ana Sayfa</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="transaction-page">
      <div className="transaction-header">
        <div className="transaction-icon">⬇️</div>
        <h1 className="transaction-title">Para Çekme</h1>
        <p className="transaction-subtitle">Hesabınızdan nakit çekin</p>
      </div>

      <div className="atm-card">
        {balance !== null && (
          <div className="current-balance-info">
            <span className="balance-info-label">Çekilebilir Bakiye</span>
            <span className="balance-info-value">
              ₺{parseFloat(balance).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        )}

        {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}

        <div className="form-group">
          <label className="form-label">Hızlı Tutar Seçimi</label>
          <div className="quick-amounts">
            {QUICK_AMOUNTS.map(q => (
              <button
                key={q}
                type="button"
                className={`quick-amount-btn ${amount === String(q) ? 'selected' : ''}`}
                onClick={() => { setAmount(String(q)); setError(''); }}
              >
                ₺{q.toLocaleString('tr-TR')}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Tutar (TL)</label>
            <input
              type="number"
              className="form-input"
              placeholder="0.00"
              value={amount}
              min="1"
              step="0.01"
              onChange={e => { setAmount(e.target.value); setError(''); }}
            />
          </div>

          <button type="submit" className="btn-atm btn-primary btn-full" disabled={loading}>
            {loading ? '⏳ İşlem yapılıyor...' : '⬇️ Para Çek'}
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

export default Withdraw;
