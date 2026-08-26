import { cookies } from 'next/headers';
import { nextServer } from './api';
import type { Note } from '@/types/note';
import { User } from '@/types/user'


export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
  tag: string;
} 

export const fetchNotes = async (search: string, page = 1, perPage = 12, tag = ""): Promise<FetchNotesResponse> => {
  const response = await nextServer.get<FetchNotesResponse>('notes', {
       headers: await getHeaders(),
        params: {
            search,
            page,
            perPage,
            ...(tag ? { tag } : {}),
        },
    });

    return response.data;
};

export const fetchNoteById = async (id: string): Promise<Note> => {
  const response = await nextServer.get<Note>(`/notes/${id}`, {
    headers: await getHeaders(),
  });
  return response.data;
};

export const checkSession = async () => {
  // Дістаємо поточні cookie
  const cookieStore = await cookies();
  const res = await nextServer.get('/auth/session', {
    headers: {
      // передаємо кукі далі
      Cookie: cookieStore.toString(),
    },
  });
  // Повертаємо повний респонс, щоб proxy мав доступ до нових cookie
  return res;
};

export const getMe = async (): Promise<User> => {
  const response = await nextServer.get<User>('/users/me', {
    headers: await getHeaders(),
  });

  return response.data;
};

const getHeaders = async () => {
  const cookieStore = await cookies();

  return {
    Cookie: cookieStore.toString(),
  };
};



export const getServerMe = async (): Promise<User> => {
  const cookieStore = await cookies();
  const { data } = await nextServer.get('/auth/me', {
    headers: {
      Cookie: cookieStore.toString(),
    },
  });
  return data;
};
