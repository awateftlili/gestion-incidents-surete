
import { useState } from 'react';
import { loginUser } from './services/api';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await loginUser(email, password);

      setUser(result.data.user);
      setToken(result.data.token);
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setEmail('');
    setPassword('');
    setError('');
  };

  if (user && token) {
    if (user.role === 'administrateur') {
      return (
        <AdminDashboard
          user={user}
          token={token}
          onLogout={handleLogout}
        />
      );
    }

    return (
      <main className="dashboard-placeholder">
        <div className="welcome-card">
          <div className="brand-icon">S</div>
          <h1>Bienvenue, {user.fullName}</h1>
          <p>Connexion réussie à la plateforme.</p>
          <div className="user-info">
            <span>Rôle</span>
            <strong>{user.role}</strong>
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            Se déconnecter
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="visual-content">
          <div className="brand">
            <div className="brand-icon">S</div>
            <span>SECURITÉ<span className="brand-dot">.</span></span>
          </div>

          <div className="visual-message">
            <span className="eyebrow">PLATEFORME DE GESTION</span>
            <h1>La sécurité commence par une bonne gestion.</h1>
            <p>
              Une plateforme centralisée pour déclarer, suivre et gérer
              efficacement les incidents de sûreté.
            </p>
          </div>

          <div className="visual-footer">
            <span>Protection</span>
            <span>•</span>
            <span>Prévention</span>
            <span>•</span>
            <span>Réactivité</span>
          </div>
        </div>
      </section>

      <section className="login-form-section">
        <div className="login-form-container">
          <div className="mobile-brand">
            <div className="brand-icon">S</div>
            <span>SECURITÉ<span className="brand-dot">.</span></span>
          </div>

          <div className="form-heading">
            <span className="eyebrow">ESPACE PROFESSIONNEL</span>
            <h2>Bienvenue</h2>
            <p>Connectez-vous à votre espace de travail.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Adresse e-mail</label>
              <input
                id="email"
                type="email"
                placeholder="nom@entreprise.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="security-note">
            <span>🔒</span>
            <p>Accès sécurisé réservé au personnel autorisé.</p>
          </div>

          <p className="copyright">
            © 2026 Gestion des Incidents de Sûreté
          </p>
        </div>
      </section>
    </main>
  );
}

export default App;
