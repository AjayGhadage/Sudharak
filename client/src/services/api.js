const envApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_URL = envApiUrl
  ? envApiUrl.replace(/\/+$/, '')
  : (typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? '/api'
      : 'http://localhost:5000/api');

const getHeaders = (isFormData = false) => {
  const token = localStorage.getItem('sudharak_token');
  const headers = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Don't set Content-Type for FormData, the browser will set it with the boundary automatically
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
};

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  let data;
  try {
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      if (!response.ok) {
        if (response.status === 413) {
          throw new Error('Image file is too large (Nginx max upload size exceeded). Please use a smaller photo or compress image.');
        }
        if (response.status === 502 || response.status === 503) {
          throw new Error('Backend service is restarting or unreachable (HTTP 502/503).');
        }
        throw new Error(`Server returned HTTP status ${response.status}`);
      }
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = { success: false, message: text };
      }
    }
  } catch (err) {
    if (!response.ok) {
      if (response.status === 413) {
        throw new Error('Image file is too large for the server. Please upload an image under 5 MB.');
      }
      throw new Error(err.message || `Server request failed with status ${response.status}`);
    }
    throw err;
  }

  if (!response.ok) {
    const error = (data && data.message) || response.statusText || `Server error (${response.status})`;
    throw new Error(error);
  }
  return data;
};

export const api = {
  get: async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'GET',
      headers: getHeaders(false)
    });
    return handleResponse(response);
  },
  
  post: async (endpoint, body, isFormData = false) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(isFormData),
      body: isFormData ? body : JSON.stringify(body)
    });
    return handleResponse(response);
  },
  
  put: async (endpoint, body) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: getHeaders(false),
      body: JSON.stringify(body)
    });
    return handleResponse(response);
  },
  
  delete: async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders(false)
    });
    return handleResponse(response);
  }
};
