import { apiClient } from '@/api';
import type { ApiClient } from '@/api/client';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { clearSession, withAuth } from './session';

// Kept apart from session.ts because the favorites store depends on session.ts.
export async function deleteAccount(
  client: ApiClient = apiClient,
): Promise<void> {
  await withAuth((token) => client.deleteMe(token), client);
  await useFavoritesStore.getState().reset(true);
  await clearSession();
}

export function displayName(user: {
  username: string;
  name?: string;
  surname?: string;
}): string {
  const full = [user.name, user.surname].filter(Boolean).join(' ').trim();
  return full || user.username;
}
