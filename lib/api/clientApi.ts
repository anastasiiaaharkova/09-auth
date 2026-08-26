//: typisation of request 

import type { Note } from '@/types/note';
import type { NoteTag } from '@/types/note';
import { nextServer } from "./api";
import { User } from "@/types/user";


//: interface

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
} 

export interface CreateNoteRequest {
    title: string;
    content: string;
    tag: NoteTag;
}


//: functions

export const fetchNotes = async (search: string, page = 1, perPage = 12, tag = ""): Promise<FetchNotesResponse> => {
    const response = await nextServer.get<FetchNotesResponse>('/notes', {
        params: {
            search,
            page,
            perPage,
            ...(tag ? { tag } : {}),
        },
    });

    return response.data;
};


export const createNote = async (note: CreateNoteRequest): Promise<Note> => {
    const response = await nextServer.post<Note>('/notes', note);
    return response.data;
}

export const deleteNote = async (id: string): Promise<Note> => {
    const response = await nextServer.delete<Note>(`/notes/${id}`);
    return response.data;
}

export const fetchNoteById = async (id: string): Promise<Note> => {
    const { data } = await nextServer.get<Note>(`/notes/${id}`);
    return data;
};

// Sign up

export type AuthRequest = {
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export const register = async (data: AuthRequest): Promise<User> => {
  const response = await nextServer.post<User>('/auth/register', data);
  return response.data;
};

export const login = async (data: LoginRequest): Promise<User> => {
  const response = await nextServer.post<User>('/auth/login', data);
  return response.data;
};

export const logout = async (): Promise<void> => {
  await nextServer.post('/auth/logout');
};

type CheckSessionResponse = {
  success: boolean;
};

export const checkSession = async (): Promise<boolean> => {
  const response = await nextServer.get<CheckSessionResponse>('/auth/session');
  return response.data.success;
};

export const getMe = async (): Promise<User> => {
  const {data} = await nextServer.get<User>('/users/me');
  return data;
};

export const updateMe = async (data: Partial<User>): Promise<User> => {
  const response = await nextServer.patch<User>('/users/me', data);
  return response.data;
};



// logout
// checkSession
// getMe
// updateMe