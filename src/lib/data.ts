import type { User, Area, ChangeRequest, ChangeRequestStatus } from './types';

// Os dados agora serão gerenciados por um banco de dados (Firestore).
// Estas listas servem como um fallback inicial ou para prototipagem.
export let users: User[] = [];

export let areas: Area[] = [];

export let units: string[] = [];

export let changeRequests: ChangeRequest[] = [];

export const getRequestById = (id: string): ChangeRequest | undefined => {
  return changeRequests.find(req => req.id === id);
};
