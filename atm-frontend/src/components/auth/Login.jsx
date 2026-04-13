import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import './Auth.css';

const Login = () => {
  const [form, setForm]       = useState({ username: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login(form.username, form.password);
      const { data } = res.data;
      login(data);
      navigate(data.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Giriş başarısız. Lütfen tekrar deneyin.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left decorative panel */}
        <div className="auth-panel">
          <div className="auth-panel-content">
            <div className="atm-logo">🏦</div>
            <h1>ATM Banking</h1>
            <p>Güvenli, hızlı ve kolay bankacılık deneyimi için hoş geldiniz.</p>
            <div className="panel-features">
              <div className="panel-feature"><span>💳</span> Para Yatırma & Çekme</div>
              <div className="panel-feature"><span>↗️</span> Anında Havale</div>
              <div className="panel-feature"><span>📊</span> İşlem Geçmişi</div>
              <div className="panel-feature"><span>🔒</span> Güvenli Bağlantı</div>
            </div>
          </div>
        </div>

        {/* Right login form */}
        <div className="auth-form-section">
          <div className="auth-form-card">
            <h2 className="auth-title">Giriş Yap</h2>
            <p className="auth-subtitle">Hesabınıza erişmek için bilgilerinizi girin</p>

            {error && (
              <div className="alert alert-error">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Kullanıcı Adı</label>
                <input
                  type="text"
                  name="username"
                  className="form-input"
                  placeholder="Kullanıcı adınızı girin"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Şifre</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
              </div>

              <div className="alert alert-info" style={{ marginTop: '0.5rem' }}>
                <span>ℹ️</span> 3 hatalı girişte hesabınız bloke olur.
              </div>

              <button
                type="submit"
                className="btn-atm btn-primary btn-full"
                style={{ marginTop: '1.25rem' }}
                disabled={loading}
              >
                {loading ? '⏳ Giriş yapılıyor...' : '🔓 Giriş Yap'}
              </button>
            </form>

            <div className="auth-footer">
              Hesabınız yok mu?{' '}
              <Link to="/register" className="auth-link">Kayıt Ol</Link>
            </div>

            {/* Demo credentials hint */}
            <div className="demo-hint">
              <p><strong>Demo Admin:</strong> admin / admin123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
