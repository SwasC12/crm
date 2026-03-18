import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ModalController } from '@ionic/angular';
import { Contact, NOTE_CONFIG, NoteType, STATUS_CONFIG } from '../models/contact.model';
import { CrmService } from '../services/crm';
import { ContactFormComponent } from '../contact-form/contact-form.component';

@Component({
  selector: 'app-contact-detail',
  templateUrl: './contact-detail.page.html',
  styleUrls: ['./contact-detail.page.scss'],
  standalone: false,
})
export class ContactDetailPage {
  contact?: Contact;
  newNoteText = '';
  newNoteType: NoteType = 'note';
  noteTypes: NoteType[] = ['note', 'call', 'email', 'meeting'];
  noteConfig = NOTE_CONFIG;
  statusConfig = STATUS_CONFIG;
  showNoteInput = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private crm: CrmService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController
  ) {}

  ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.contact = this.crm.getById(id);
  }

  async editContact() {
    const modal = await this.modalCtrl.create({
      component: ContactFormComponent,
      componentProps: { contact: this.contact },
      breakpoints: [0, 1],
      initialBreakpoint: 1,
      handle: false,
    });
    await modal.present();
    const { data } = await modal.onWillDismiss();
    if (data?.saved) this.contact = this.crm.getById(this.contact!.id);
  }

  async deleteContact() {
    const alert = await this.alertCtrl.create({
      header: 'Delete Contact',
      message: `Remove ${this.contact?.name}? This cannot be undone.`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          cssClass: 'alert-danger',
          handler: () => {
            this.crm.delete(this.contact!.id);
            this.router.navigate(['/tabs/contacts']);
          },
        },
      ],
    });
    await alert.present();
  }

  addNote() {
    if (!this.newNoteText.trim()) return;
    this.crm.addNote(this.contact!.id, this.newNoteText.trim(), this.newNoteType);
    this.contact = this.crm.getById(this.contact!.id);
    this.newNoteText = '';
    this.showNoteInput = false;
  }

  async deleteNote(noteId: string) {
    this.crm.deleteNote(this.contact!.id, noteId);
    this.contact = this.crm.getById(this.contact!.id);
  }

  toggleStar() {
    this.crm.toggleStar(this.contact!.id);
    this.contact = this.crm.getById(this.contact!.id);
  }

  waLink(phone: string): string {
    return 'https://wa.me/' + phone.replace(/ /g, '');
  }

  goBack() { this.router.navigate(['/tabs/contacts']); }

  initials(name: string) { return this.crm.initials(name); }
  timeAgo(d: string)     { return this.crm.timeAgo(d); }
  formatDate(d: string)  { return this.crm.formatDate(d); }
  followUpStatus(d: string) { return this.crm.followUpStatus(d); }
}
