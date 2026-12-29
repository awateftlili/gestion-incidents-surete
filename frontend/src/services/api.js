
const API_BASE_URL = 'http://localhost:4000/api';

const apiRequest = async (endpoint, options = {}, token = null) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Une erreur est survenue');
  }

  return data;
};

export const loginUser = async (email, password) => {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
};

export const getUsers = async (token) => {
  return apiRequest('/users', {}, token);
};

export const createWorker = async (userData, token) => {
  return apiRequest('/users', {
    method: 'POST',
    body: JSON.stringify(userData)
  }, token);
};

export const createSafetyOfficer = async (userData, token) => {
  return apiRequest('/users/safety-officers', {
    method: 'POST',
    body: JSON.stringify(userData)
  }, token);
};

export const getIncidents = async (token) => {
  return apiRequest('/incidents', {}, token);
};
export const getSites = async (token) => {
  return apiRequest('/sites', {}, token);
};