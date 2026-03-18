import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { Contact, ContactStatus, STATUS_CONFIG } from '../models/contact.model';
import { CrmService } from '../services/crm';
import { ContactFormComponent } from '../contact-form/contact-form.component';

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.page.html',
  styleUrls: ['./contacts.page.scss'],
  standalone: false,
})
export class ContactsPage {
  searchQuery = '';
  activeStatus: ContactStatus | 'all' = 'all';
  sortMode: 'recent' | 'az' = 'recent';
  results: Contact[] = [];
  stats = { total: 0, leads: 0, prospects: 0, clients: 0, followUps: 0 };

  statusFilters: Array<{ key: ContactStatus | 'all'; label: string }> = [
    { key: 'all',      label: 'All' },
    { key: 'lead',     label: 'Leads' },
    { key: 'prospect', label: 'Prospects' },
    { key: 'client',   label: 'Clients' },
    { key: 'inactive', label: 'Inactive' },
  ];

  statusConfig = STATUS_CONFIG;

  constructor(
    private crm: CrmService,
    private router: Router,
    private modalCtrl: ModalController
  ) {}

  ionViewWillEnter() {
    this.refresh();
  }

  refresh() {
    this.stats = this.crm.getStats();
    this.runSearch();
  }

  onSearch(e: any) {
    this.searchQuery = e.detail.value ?? '';
    this.runSearch();
  }

  setStatus(s: ContactStatus | 'all') {
    this.activeStatus = s;
    this.runSearch();
  }

  toggleSort() {
    this.sortMode = this.sortMode === 'recent' ? 'az' : 'recent';
    this.runSearch();
  }

  runSearch() {
    this.results = this.crm.search(this.searchQuery, this.activeStatus, this.sortMode);
  }

  openContact(id: string) {
    this.router.navigate(['/contact', id]);
  }

  toggleStar(id: string, event: Event) {
    event.stopPropagation();
    this.crm.toggleStar(id);
    this.refresh();
  }

  exportContacts() {
    const data = this.crm.exportContacts();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocket-crm-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async addContact() {
    const modal = await this.modalCtrl.create({
      component: ContactFormComponent,
      breakpoints: [0, 1],
      initialBreakpoint: 1,
      handle: false,
    });
    await modal.present();
    const { data } = await modal.onWillDismiss();
    if (data?.saved) this.refresh();
  }

  initials(name: string) { return this.crm.initials(name); }
  timeAgo(d: string)     { return this.crm.timeAgo(d); }
}
