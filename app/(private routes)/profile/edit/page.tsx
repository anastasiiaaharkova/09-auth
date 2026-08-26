'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useRouter } from 'next/navigation';
import { getMe, updateMe } from '@/lib/api/clientApi';
import { useAuthStore } from '@/lib/store/authStore';
import type { User } from '@/types/user';
import css from './EditProfile.module.css';

const EditProfile = () => {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [user, setUserData] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getMe();
        setUserData(currentUser);
        setUsername(currentUser.username);
      } catch (loadError) {
        setError(
          isAxiosError(loadError)
            ? loadError.response?.data?.error ?? 'Failed to load profile'
            : 'Failed to load profile',
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSaving(true);

    try {
      const updatedUser = await updateMe({ username });
      setUser(updatedUser);
      router.replace('/profile');
    } catch (saveError) {
      setError(
        isAxiosError(saveError)
          ? saveError.response?.data?.error ?? 'Failed to update profile'
          : 'Failed to update profile',
      );
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <main className={css.mainContent}>Loading profile...</main>;
  }

  if (!user) {
    return <main className={css.mainContent}>{error || 'Profile unavailable'}</main>;
  }

  return (
    <main className={css.mainContent}>
      <div className={css.profileCard}>
        <h1 className={css.formTitle}>Edit Profile</h1>

        <Image
          src={user.avatar}
          alt="User Avatar"
          width={120}
          height={120}
          className={css.avatar}
        />

        <form className={css.profileInfo} onSubmit={handleSubmit}>
          <div className={css.usernameWrapper}>
            <label htmlFor="username">Username:</label>
            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className={css.input}
              required
            />
          </div>

          <p>Email: {user.email}</p>

          <div className={css.actions}>
            <button type="submit" className={css.saveButton} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              className={css.cancelButton}
              onClick={() => router.push('/profile')}
            >
              Cancel
            </button>
          </div>
          {error && <p className={css.error}>{error}</p>}
        </form>
      </div>
    </main>
  );
};

export default EditProfile;