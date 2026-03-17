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

  runSearch() {
    this.results = this.crm.search(this.searchQuery, this.activeStatus);
  }

  openContact(id: string) {
    this.router.navigate(['/contact', id]);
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
