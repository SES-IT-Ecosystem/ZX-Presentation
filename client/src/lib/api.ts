// src/lib/api.ts
const API_URL = 'http://localhost:4000';

export const authFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('access_token');

  // 1. Handle Headers intelligently
  const headers: HeadersInit = {
    Authorization: token ? `Bearer ${token}` : '',
    ...(options.headers || {}),
  };

  // 2. Fix for File Uploads (FormData)
  // If we are sending files, we MUST NOT set Content-Type manually. 
  // The browser will handle it (setting multipart/form-data + boundary).
  // If it's just text/JSON, we enforce application/json.
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // 3. Ensure clean URL formatting
  const url = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const fullUrl = `${API_URL}${url}`;

  console.log('🌐 Fetching:', fullUrl);

  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers,
    });

    // 4. Handle Auth Errors (401)
    if (response.status === 401) {
      console.warn('🔒 Session expired or invalid. Logging out...');
      localStorage.removeItem('access_token');
      window.location.href = '/login'; // Force redirect to login
      throw new Error('Session expired');
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ API Error ${response.status}:`, errorText);
      throw new Error(errorText || `Request failed with status ${response.status}`);
    }

    // 5. Handle empty responses (like 204 No Content)
    if (response.status === 204) return null;

    return response.json();
  } catch (error) {
    console.error('API Request Failed:', error);
    throw error;
  }
};