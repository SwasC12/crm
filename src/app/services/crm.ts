import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Contact, ContactStatus, CrmNote, NoteType } from '../models/contact.model';

const STORAGE_KEY = 'pocketcrm_contacts';
const AVATAR_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#3b82f6', '#ef4444', '#14b8a6',
  '#f97316', '#06b6d4',
];

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

@Injectable({ providedIn: 'root' })
export class CrmService {
  private contacts: Contact[] = [];
  private _contacts$ = new BehaviorSubject<Contact[]>([]);

  get contacts$() { return this._contacts$.asObservable(); }

  constructor() { this.load(); }

  private load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.contacts = raw ? JSON.parse(raw) : [];
    } catch { this.contacts = []; }
    this._contacts$.next([...this.contacts]);
  }

  private persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.contacts));
    this._contacts$.next([...this.contacts]);
  }

  getAll(): Contact[] { return [...this.contacts]; }

  getById(id: string): Contact | undefined {
    return this.contacts.find(c => c.id === id);
  }

  getFollowUps(): Contact[] {
    return this.contacts
      .filter(c => c.followUpDate)
      .sort((a, b) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime());
  }

  search(query: string, status?: ContactStatus | 'all', sortMode: 'recent' | 'az' = 'recent'): Contact[] {
    const q = query.toLowerCase().trim();
    let list = this.contacts;
    if (status && status !== 'all') list = list.filter(c => c.status === status);
    if (q) {
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.company?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return [...list].sort((a, b) => {
      if (a.starred && !b.starred) return -1;
      if (!a.starred && b.starred) return 1;
      if (sortMode === 'az') return a.name.localeCompare(b.name);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }

  toggleStar(id: string): void {
    const idx = this.contacts.findIndex(c => c.id === id);
    if (idx === -1) return;
    this.contacts[idx] = { ...this.contacts[idx], starred: !this.contacts[idx].starred };
    this.persist();
  }

  exportContacts(): string {
    return JSON.stringify(this.contacts, null, 2);
  }

  getStats() {
    const all = this.contacts;
    return {
      total:     all.length,
      leads:     all.filter(c => c.status === 'lead').length,
      prospects: all.filter(c => c.status === 'prospect').length,
      clients:   all.filter(c => c.status === 'client').length,
      followUps: all.filter(c => !!c.followUpDate).length,
    };
  }

  create(data: Partial<Contact>): Contact {
    const contact: Contact = {
      id:          uid(),
      name:        data.name!,
      company:     data.company,
      jobTitle:    data.jobTitle,
      email:       data.email,
      phone:       data.phone,
      status:      data.status ?? 'lead',
      tags:        data.tags ?? [],
      notes:       [],
      followUpDate: data.followUpDate,
      avatarColor: AVATAR_COLORS[this.contacts.length % AVATAR_COLORS.length],
      createdAt:   new Date().toISOString(),
      updatedAt:   new Date().toISOString(),
    };
    this.contacts.unshift(contact);
    this.persist();
    return contact;
  }

  update(id: string, data: Partial<Contact>): void {
    const idx = this.contacts.findIndex(c => c.id === id);
    if (idx === -1) return;
    this.contacts[idx] = { ...this.contacts[idx], ...data, id, updatedAt: new Date().toISOString() };
    this.persist();
  }

  delete(id: string): void {
    this.contacts = this.contacts.filter(c => c.id !== id);
    this.persist();
  }

  addNote(contactId: string, content: string, type: NoteType): void {
    const contact = this.contacts.find(c => c.id === contactId);
    if (!contact) return;
    contact.notes.unshift({ id: uid(), content, type, createdAt: new Date().toISOString() });
    contact.updatedAt = new Date().toISOString();
    this.persist();
  }

  deleteNote(contactId: string, noteId: string): void {
    const contact = this.contacts.find(c => c.id === contactId);
    if (!contact) return;
    contact.notes = contact.notes.filter(n => n.id !== noteId);
    this.persist();
  }

  initials(name: string): string {
    return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    if (d < 7) return `${d}d ago`;
    return new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  followUpStatus(date: string): 'overdue' | 'today' | 'upcoming' {
    const d = new Date(date);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (target < today) return 'overdue';
    if (target.getTime() === today.getTime()) return 'today';
    return 'upcoming';
  }
}
