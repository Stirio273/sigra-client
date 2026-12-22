import type { Technician } from '../types/technician';
import { buildHeaders } from './http';

const API_URL = import.meta.env.VITE_API_URL;

export const technicianService = {
  getAll: async (): Promise<Technician[]> => {
    const response = await fetch(`${API_URL}/utilisateurs/technicians/active`, {
      method: 'GET',
      credentials: 'include',
      headers: buildHeaders(),
    });

    if (!response.ok) {
      throw new Error('TECHNICIANS_FETCH_FAILED');
    }

    return response.json();
  },
};
