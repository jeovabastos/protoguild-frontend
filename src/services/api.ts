import { supabase } from './supabase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333/api';

// export async function fetchApi(endpoint: string, options: RequestInit = {}) {
//   // getSession() já renova o token automaticamente quando ele expira
//   const {
//     data: { session },
//   } = await supabase.auth.getSession();

//   const headers: Record<string, string> = {
//     'Content-Type': 'application/json',
//     ...(options.headers as Record<string, string>),
//   };

//   if (session?.access_token) {
//     headers['Authorization'] = `Bearer ${session.access_token}`;
//   }

//   return fetch(`${API_URL}${endpoint}`, {
//     ...options,
//     headers,
//   });
// }

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers: Record<string, string> = {};

  // Só declara JSON quando existe corpo (DELETE e GET não têm)
  if (options.body != null) {
    headers['Content-Type'] = 'application/json';
  }

  Object.assign(headers, options.headers as Record<string, string>);

  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
}