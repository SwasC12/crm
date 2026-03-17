import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ContactDetailPageRoutingModule } from './contact-detail-routing.module';
import { ContactDetailPage } from './contact-detail.page';
import { ContactFormModule } from '../contact-form/contact-form.module';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, ContactDetailPageRoutingModule, ContactFormModule],
  declarations: [ContactDetailPage],
})
export class ContactDetailPageModule {}
