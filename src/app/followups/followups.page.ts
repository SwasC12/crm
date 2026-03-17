import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Contact, STATUS_CONFIG } from '../models/contact.model';
import { CrmService } from '../services/crm';

@Component({
  selector: 'app-followups',
  templateUrl: './followups.page.html',
  styleUrls: ['./followups.page.scss'],
  standalone: false,
})
export class FollowupsPage {
  overdue: Contact[] = [];
  today: Contact[] = [];
  upcoming: Contact[] = [];
  statusConfig = STATUS_CONFIG;

  constructor(private crm: CrmService, private router: Router) {}

  ionViewWillEnter() { this.load(); }

  load() {
    const all = this.crm.getFollowUps();
    this.overdue  = all.filter(c => this.crm.followUpStatus(c.followUpDate!) === 'overdue');
    this.today    = all.filter(c => this.crm.followUpStatus(c.followUpDate!) === 'today');
    this.upcoming = all.filter(c => this.crm.followUpStatus(c.followUpDate!) === 'upcoming');
  }

  open(id: string) { this.router.navigate(['/contact', id]); }

  initials(n: string) { return this.crm.initials(n); }
  formatDate(d: string) { return this.crm.formatDate(d); }

  get total() { return this.overdue.length + this.today.length + this.upcoming.length; }
}
