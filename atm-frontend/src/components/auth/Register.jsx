import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import './Auth.css';

const Register = () => {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '',
    firstName: '', lastName: '', phoneNumber: '',
  });
  const [errors, setErrors]   = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]  = useState(false);
  const [success, setSuccess]  = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.username || form.username.length < 3)
      errs.username = 'Kullanıcı adı en az 3 karakter olmalıdır.';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email))
      errs.email = 'Geçerli bir e-posta adresi giriniz.';
    if (!form.password || form.password.length < 6)
      errs.password = 'Şifre en az 6 karakter olmalıdır.';
    if (form.password !== form.confirmPassword)
      errs.confirmPassword = 'Şifreler eşleşmiyor.';
    if (!form.firstName) errs.firstName = 'Ad boş olamaz.';
    if (!form.lastName)  errs.lastName  = 'Soyad boş olamaz.';
    if (form.phoneNumber && !/^[0-9]{10,11}$/.test(form.phoneNumber))
      errs.phoneNumber = 'Geçerli bir telefon numarası giriniz (10-11 rakam).';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const { confirmPassword, ...submitData } = form;
      await authService.register(submitData);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      const msg = err.response?.data?.message || 'Kayıt başarısız. Lütfen tekrar deneyin.';
      setApiError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="success-page">
          <div className="success-icon">✅</div>
          <h2>Kayıt Başarılı!</h2>
          <p>Hesabınız oluşturuldu. Giriş sayfasına yönlendiriliyorsunuz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container register-container">
        <div className="auth-panel">
          <div className="auth-panel-content">
            <div className="atm-logo">🏦</div>
            <h1>ATM Banking</h1>
            <p>Yeni hesap oluşturarak güvenli bankacılık hizmetlerinden yararlanın.</p>
            <div className="panel-features">
              <div className="panel-feature"><span>🆓</span> Ücretsiz Hesap Açma</div>
              <div className="panel-feature"><span>🔒</span> Şifreli Güvenlik</div>
              <div className="panel-feature"><span>⚡</span> Anında Aktivasyon</div>
            </div>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-card">
            <h2 className="auth-title">Yeni Hesap Oluştur</h2>
            <p className="auth-subtitle">Bilgilerinizi girerek kayıt olun</p>

            {apiError && (
              <div className="alert alert-error"><span>⚠️</span> {apiError}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Ad</label>
                  <input type="text" name="firstName" className="form-input"
                    placeholder="Adınız" value={form.firstName} onChange={handleChange} />
                  {errors.firstName && <span className="form-error">{errors.firstName}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Soyad</label>
                  <input type="text" name="lastName" className="form-input"
                    placeholder="Soyadınız" value={form.lastName} onChange={handleChange} />
                  {errors.lastName && <span className="form-error">{errors.lastName}</span>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Kullanıcı Adı</label>
                <input type="text" name="username" className="form-input"
                  placeholder="Kullanıcı adı seçin" value={form.username} onChange={handleChange} />
                {errors.username && <span className="form-error">{errors.username}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">E-posta</label>
                <input type="email" name="email" className="form-input"
                  placeholder="ornek@email.com" value={form.email} onChange={handleChange} />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Telefon (opsiyonel)</label>
                <input type="tel" name="phoneNumber" className="form-input"
                  placeholder="05XXXXXXXXX" value={form.phoneNumber} onChange={handleChange} />
                {errors.phoneNumber && <span className="form-error">{errors.phoneNumber}</span>}
              </div>

              <div className="grid-2" style={{ gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Şifre</label>
                  <input type="password" name="password" className="form-input"
                    placeholder="En az 6 karakter" value={form.password} onChange={handleChange} />
                  {errors.password && <span className="form-error">{errors.password}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Şifre Tekrar</label>
                  <input type="password" name="confirmPassword" className="form-input"
                    placeholder="••••••••" value={form.confirmPassword} onChange={handleChange} />
                  {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
                </div>
              </div>

              <button type="submit" className="btn-atm btn-primary btn-full"
                style={{ marginTop: '1rem' }} disabled={loading}>
                {loading ? '⏳ Kayıt yapılıyor...' : '✅ Kayıt Ol'}
              </button>
            </form>

            <div className="auth-footer">
              Zaten hesabınız var mı?{' '}
              <Link to="/login" className="auth-link">Giriş Yap</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
