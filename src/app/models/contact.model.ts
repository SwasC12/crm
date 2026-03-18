export type ContactStatus = 'lead' | 'prospect' | 'client' | 'inactive';
export type NoteType = 'note' | 'call' | 'email' | 'meeting';

export const STATUS_CONFIG: Record<ContactStatus, { label: string; color: string; bg: string; icon: string }> = {
  lead:     { label: 'Lead',     color: '#7c3aed', bg: '#ede9fe', icon: 'iconoir-sparks' },
  prospect: { label: 'Prospect', color: '#d97706', bg: '#fef3c7', icon: 'iconoir-eye' },
  client:   { label: 'Client',   color: '#059669', bg: '#d1fae5', icon: 'iconoir-check-circle' },
  inactive: { label: 'Inactive', color: '#6b7280', bg: '#f3f4f6', icon: 'iconoir-pause-window' },
};

export const NOTE_CONFIG: Record<NoteType, { label: string; icon: string; color: string }> = {
  note:    { label: 'Note',    icon: 'iconoir-notes',    color: '#6366f1' },
  call:    { label: 'Call',    icon: 'iconoir-phone',    color: '#10b981' },
  email:   { label: 'Email',   icon: 'iconoir-mail',     color: '#3b82f6' },
  meeting: { label: 'Meeting', icon: 'iconoir-calendar', color: '#f59e0b' },
};

export interface CrmNote {
  id: string;
  content: string;
  type: NoteType;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  company?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  status: ContactStatus;
  tags: string[];
  notes: CrmNote[];
  followUpDate?: string;
  avatarColor: string;
  starred?: boolean;
  createdAt: string;
  updatedAt: string;
}
