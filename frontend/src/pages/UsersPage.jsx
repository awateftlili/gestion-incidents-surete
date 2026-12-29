
import { useEffect, useState } from 'react';
import {
  getSites,
  createWorker,
  createSafetyOfficer
} from '../services/api';

function UsersPage({ users, token, onRefresh }) {
  const [sites, setSites] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [role, setRole] = useState('ouvrier');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [siteId, setSiteId] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadingSites, setLoadingSites] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchSites = async () => {
      try {
        const result = await getSites(token);
        setSites(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingSites(false);
      }
    };

    fetchSites();
  }, [token]);

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPassword('');
    setSiteId('');
    setRole('ouvrier');
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const userData = {
        fullName,
        email,
        password
      };

      if (role === 'responsable_surete') {
        await createSafetyOfficer(
          { ...userData, siteId },
          token
        );
      } else {
        await createWorker(userData, token);
      }

      setSuccess('Compte utilisateur créé avec succès.');

      resetForm();
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getRoleLabel = (userRole) => {
    const labels = {
      administrateur: 'Administrateur',
      responsable_surete: 'Responsable sûreté',
      ouvrier: 'Ouvrier'
    };

    return labels[userRole] || userRole;
  };

  const getSiteName = (id) => {
    const site = sites.find((item) => item.id === id);
    return site ? site.name : 'Non affecté';
  };

  return (
    <section className="dashboard-content">
      <div className="dashboard-panel full-panel">
        <div className="panel-heading">
          <div>
            <h3>Liste des utilisateurs</h3>
            <span>{users.length} utilisateur(s)</span>
          </div>

          <button
            className="add-user-button"
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setSuccess('');
            }}
          >
            {showForm ? 'Annuler' : '+ Ajouter un utilisateur'}
          </button>
        </div>

        {error && (
          <div className="dashboard-error">{error}</div>
        )}

        {success && (
          <div className="dashboard-success">{success}</div>
        )}

        {showForm && (
          <form className="user-form" onSubmit={handleSubmit}>
            <h3>Créer un compte utilisateur</h3>

            <div className="form-group">
              <label>Type de compte</label>
              <select
                value={role}
                onChange={(event) => {
                  setRole(event.target.value);
                  setSiteId('');
                }}
              >
                <option value="ouvrier">Ouvrier</option>
                <option value="responsable_surete">
                  Responsable sûreté
                </option>
              </select>
            </div>

            <div className="form-group">
              <label>Nom complet</label>
              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                minLength={3}
                maxLength={150}
                required
                placeholder="Nom et prénom"
              />
            </div>

            <div className="form-group">
              <label>Adresse email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="exemple@entreprise.com"
              />
            </div>

            <div className="form-group">
              <label>Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={12}
                maxLength={128}
                required
                placeholder="Minimum 12 caractères"
              />
            </div>

            {role === 'responsable_surete' && (
              <div className="form-group">
                <label>Site d'affectation</label>

                <select
                  value={siteId}
                  onChange={(event) => setSiteId(event.target.value)}
                  required
                  disabled={loadingSites}
                >
                  <option value="">
                    {loadingSites
                      ? 'Chargement des sites...'
                      : 'Sélectionner un site'}
                  </option>

                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>

                {!loadingSites && sites.length === 0 && (
                  <small>Aucun site actif disponible.</small>
                )}
              </div>
            )}

            <button
              type="submit"
              className="submit-user-button"
              disabled={
                loading ||
                (role === 'responsable_surete' &&
                  (!siteId || sites.length === 0))
              }
            >
              {loading ? 'Création...' : 'Créer le compte'}
            </button>
          </form>
        )}

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nom complet</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Site</th>
                <th>État</th>
              </tr>
            </thead>

            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td>{item.full_name}</td>
                  <td>{item.email}</td>
                  <td>{getRoleLabel(item.role)}</td>
                  <td>{getSiteName(item.site_id)}</td>
                  <td>
                    <span className={`status-badge ${
                      item.is_active ? 'active' : 'inactive'
                    }`}>
                      {item.is_active ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="5">
                    Aucun utilisateur disponible.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default UsersPage;
