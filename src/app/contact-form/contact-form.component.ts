import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Contact, ContactStatus } from '../models/contact.model';
import { CrmService } from '../services/crm';

@Component({
  selector: 'app-contact-form',
  templateUrl: './contact-form.component.html',
  styleUrls: ['./contact-form.component.scss'],
  standalone: false,
})
export class ContactFormComponent implements OnInit {
  @Input() contact?: Contact;

  name = '';
  company = '';
  jobTitle = '';
  email = '';
  phone = '';
  status: ContactStatus = 'lead';
  followUpDate = '';
  tagsRaw = '';

  statuses: ContactStatus[] = ['lead', 'prospect', 'client', 'inactive'];
  statusLabels: Record<ContactStatus, string> = {
    lead: 'Lead', prospect: 'Prospect', client: 'Client', inactive: 'Inactive'
  };

  get isEdit() { return !!this.contact; }
  get isValid() { return this.name.trim().length > 0; }

  constructor(private modalCtrl: ModalController, private crm: CrmService) {}

  ngOnInit() {
    if (this.contact) {
      this.name        = this.contact.name;
      this.company     = this.contact.company ?? '';
      this.jobTitle    = this.contact.jobTitle ?? '';
      this.email       = this.contact.email ?? '';
      this.phone       = this.contact.phone ?? '';
      this.status      = this.contact.status;
      this.followUpDate = this.contact.followUpDate ?? '';
      this.tagsRaw     = this.contact.tags.join(', ');
    }
  }

  save() {
    if (!this.isValid) return;
    const tags = this.tagsRaw.split(',').map(t => t.trim()).filter(Boolean);
    const data: Partial<Contact> = {
      name: this.name.trim(),
      company: this.company.trim() || undefined,
      jobTitle: this.jobTitle.trim() || undefined,
      email: this.email.trim() || undefined,
      phone: this.phone.trim() || undefined,
      status: this.status,
      followUpDate: this.followUpDate || undefined,
      tags,
    };

    if (this.isEdit) {
      this.crm.update(this.contact!.id, data);
    } else {
      this.crm.create(data);
    }
    this.modalCtrl.dismiss({ saved: true });
  }

  cancel() {
    this.modalCtrl.dismiss();
  }
}
