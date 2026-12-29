import { useEffect, useState } from 'react';
import UsersPage from './UsersPage';
function AdminDashboard({ user, token, onLogout }) {
  const [activePage, setActivePage] = useState('dashboard');
  const [users, setUsers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError('');

      try {
        const headers = {
          Authorization: `Bearer ${token}`
        };

        const [usersResponse, incidentsResponse] = await Promise.all([
          fetch('http://localhost:4000/api/users', { headers }),
          fetch('http://localhost:4000/api/incidents', { headers })
        ]);
const refreshUsers = async () => {
  const response = await fetch('http://localhost:4000/api/users', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Erreur utilisateurs');
  }

  setUsers(result.data || []);
};
        const usersResult = await usersResponse.json();
        const incidentsResult = await incidentsResponse.json();

        if (!usersResponse.ok) {
          throw new Error(usersResult.message || 'Erreur utilisateurs');
        }

        if (!incidentsResponse.ok) {
          throw new Error(incidentsResult.message || 'Erreur incidents');
        }

        setUsers(usersResult.data || []);
        setIncidents(incidentsResult.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);
const refreshUsers = async () => {
  const response = await fetch('http://localhost:4000/api/users', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Erreur utilisateurs');
  }

  setUsers(result.data || []);
};
  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: '▦' },
    { id: 'users', label: 'Utilisateurs', icon: '♙' },
    { id: 'incidents', label: 'Incidents', icon: '⚠' }
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-icon">S</div>
          <span>SECURITÉ<span className="brand-dot">.</span></span>
        </div>

        <div className="sidebar-section-label">MENU PRINCIPAL</div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-link ${
                activePage === item.id ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="profile-avatar">
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
            <div className="profile-details">
              <strong>{user.fullName}</strong>
              <span>Administrateur</span>
            </div>
          </div>

          <button className="sidebar-logout" onClick={onLogout}>
            ↪ Se déconnecter
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>
              {activePage === 'dashboard' && 'Tableau de bord'}
              {activePage === 'users' && 'Gestion des utilisateurs'}
              {activePage === 'incidents' && 'Gestion des incidents'}
            </h1>
            <p>Plateforme de gestion des incidents de sûreté</p>
          </div>

          <div className="header-user">
            <div className="profile-avatar">
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.fullName}</strong>
              <span>Administrateur</span>
            </div>
          </div>
        </header>

        {error && <div className="dashboard-error">{error}</div>}

        {loading ? (
          <div className="dashboard-loading">
            Chargement des données...
          </div>
        ) : (
          <>
            {activePage === 'dashboard' && (
              <section className="dashboard-content">
                <div className="welcome-banner">
                  <div>
                    <span>ESPACE ADMINISTRATEUR</span>
                    <h2>Bienvenue, {user.fullName}</h2>
                    <p>
                      Gérez les utilisateurs et suivez les incidents
                      de sûreté depuis votre espace.
                    </p>
                  </div>
                  <div className="welcome-symbol">S</div>
                </div>

                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon blue">♙</div>
                    <span>Total utilisateurs</span>
                    <strong>{users.length}</strong>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon orange">⚠</div>
                    <span>Total incidents</span>
                    <strong>{incidents.length}</strong>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon purple">◷</div>
                    <span>En cours</span>
                    <strong>
                      {incidents.filter((i) => i.status === 'en_cours').length}
                    </strong>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon green">✓</div>
                    <span>Clôturés</span>
                    <strong>
                      {incidents.filter((i) => i.status === 'cloture').length}
                    </strong>
                  </div>
                </div>

                <div className="dashboard-panel">
                  <div className="panel-heading">
                    <h3>Incidents récents</h3>
                    <button onClick={() => setActivePage('incidents')}>
                      Voir tout →
                    </button>
                  </div>

                  {incidents.length === 0 ? (
                    <p className="empty-message">Aucun incident disponible.</p>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>Titre</th>
                            <th>Catégorie</th>
                            <th>Gravité</th>
                            <th>Statut</th>
                          </tr>
                        </thead>
                        <tbody>
                          {incidents.slice(0, 5).map((incident) => (
                            <tr key={incident.id}>
                              <td>{incident.title}</td>
                              <td>{incident.category}</td>
                              <td>{incident.severity}</td>
                              <td>
                                <span className={`status-badge ${incident.status}`}>
                                  {incident.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>
            )}

    {activePage === 'users' && (
  <UsersPage
    users={users}
    token={token}
    onRefresh={refreshUsers}
  />
)}

            {activePage === 'incidents' && (
              <section className="dashboard-panel full-panel">
                <div className="panel-heading">
                  <h3>Liste des incidents</h3>
                  <span>{incidents.length} incident(s)</span>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Titre</th>
                        <th>Catégorie</th>
                        <th>Gravité</th>
                        <th>Statut</th>
                        <th>Localisation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incidents.map((incident) => (
                        <tr key={incident.id}>
                          <td>{incident.title}</td>
                          <td>{incident.category}</td>
                          <td>{incident.severity}</td>
                          <td>
                            <span className={`status-badge ${incident.status}`}>
                              {incident.status}
                            </span>
                          </td>
                          <td>{incident.location_description || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
