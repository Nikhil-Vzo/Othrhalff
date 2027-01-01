import { UserProfile } from '../types';
import { isProfileComplete } from '../lib/profileHelper';
import { supabase, SUPABASE_AUTH_STORAGE_KEY } from '../lib/supabase';

const LOCAL_STORAGE_KEY = 'otherhalf_session';

export const authService = {
  // Persist only fields owned by the form. Never write a local draft to another account.
  saveOnboarding: async (id: string, fields: {
    real_name: string; age: number; gender: string; university: string;
    branch: string; year: string; looking_for: string[]; avatar: string;
  } | { branch: string; age?: number }, initialUpdatedAt: string | null) => {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user?.email || user.id !== id) {
      throw new Error('Your session changed. Sign in again before saving.');
    }
    const updates = { ...fields, updated_at: new Date().toISOString() };
    const readLatest = async () => {
      const latest = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
      if (latest.error) throw latest.error;
      return latest.data;
    };

    // Match the exact database timestamp, including any fractional seconds.
    // A signup trigger may have filled in a blank row while the form was open.
    let version = initialUpdatedAt;
    for (let attempt = 0; attempt < 2; attempt++) {
      const query = supabase.from('profiles').update(updates).eq('id', id);
      const guarded = version === null ? query.is('updated_at', null) : query.eq('updated_at', version);
      const result = await guarded.select('*').maybeSingle();
      if (result.error) throw result.error;
      if (result.data) return { row: result.data, written: true };

      const latest = await readLatest();
      // A returning student's partial form must never recreate a missing row
      // or write over a more recent answer. Let the view check the latest row.
      if (!('real_name' in fields)) return { row: latest, written: false };
      if (!latest) break;
      if (isProfileComplete(latest)) return { row: latest, written: false };
      if (attempt === 1 || version === latest.updated_at) throw new Error('Profile changed during setup');
      version = latest.updated_at ?? null;
    }

    // Normally the signup trigger creates the row. Never overwrite a concurrent insert.
    const inserted = await supabase.from('profiles').insert({
      ...updates, id, university_email: user.email,
      anonymous_id: 'User#' + id.replace(/-/g, '').slice(0, 8).toUpperCase()
    }).select('*').single();
    if (inserted.error?.code === '23505') return { row: await readLatest(), written: false };
    if (inserted.error || !inserted.data) throw inserted.error || new Error('Missing profile');
    return { row: inserted.data, written: true };
  },

  getCurrentUser: (): UserProfile | null => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch (err) {
      // CORRUPTION GUARD: a truncated/tampered value previously threw inside
      // the AuthProvider useState initializer, white-screening the whole app
      // until the user manually cleared storage. Purge and degrade instead.
      console.warn('[Auth] Corrupted session in localStorage — clearing it:', err);
      try { localStorage.removeItem(LOCAL_STORAGE_KEY); } catch (_) {}
      return null;
    }
  },

  logout: async () => {
    // Storage may be disabled even when Supabase has an in-memory session.
    try { localStorage.removeItem(LOCAL_STORAGE_KEY); } catch { /* best effort */ }
    let previousSession: string | null = null;
    try { previousSession = localStorage.getItem(SUPABASE_AUTH_STORAGE_KEY); } catch { /* best effort */ }

    try {
      const result = await supabase.auth.signOut();
      if (result?.error) console.warn('[Auth] Remote sign-out failed.');
    } catch {
      console.warn('[Auth] Unable to complete sign-out through Supabase.');
    }

    // Supabase normally clears its own session. Only remove a leftover copy
    // if another tab has not replaced it with a new sign-in in the meantime.
    try {
      if (previousSession !== null && localStorage.getItem(SUPABASE_AUTH_STORAGE_KEY) === previousSession) {
        localStorage.removeItem(SUPABASE_AUTH_STORAGE_KEY);
      }
    } catch { /* Storage access is optional. */ }
  },
  /**
   * Compress and resize an image before converting to base64
   * Max size: 600x600, JPEG quality: 82.5%
   */
  compressImage: (file: File, maxSize: number = 600, quality: number = 0.825): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          // Calculate new dimensions
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          // Create canvas and resize
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            reject(new Error('Failed to get canvas context'));
            return;
          }

          // Draw resized image
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to compressed JPEG base64
          const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedBase64);
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  },

  uploadAvatar: async (file: File): Promise<string> => {
    try {
      // Compress image to 1024px and 0.85 quality before returning
      return await authService.compressImage(file, 1024, 0.85);
    } catch (err) {
      console.error('Image compression failed, using original:', err);
      // Fallback to original (uncompressed) if compression fails
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve((reader.result as string) || '');
        };
        reader.onerror = () => {
          resolve('');
        };
        reader.readAsDataURL(file);
      });
    }
  },

  signInWithGoogle: async () => {
    if (!supabase) throw new Error('Supabase client not initialized');

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      }
    });

    if (error) throw error;
    return data;
  },

  signInWithMagicLink: async (email: string) => {
    if (!supabase) throw new Error('Supabase client not initialized');

    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      }
    });

    if (error) throw error;
    return data;
  }
};
