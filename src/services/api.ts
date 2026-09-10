const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('admin_token');

  // Tipamos diretamente como Record<string, string>
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    // Se o token expirou ou for inválido, limpa a sessão local
    localStorage.removeItem('admin_token');
  }

  return response;
}