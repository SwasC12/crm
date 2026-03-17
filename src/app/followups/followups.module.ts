import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FollowupsPageRoutingModule } from './followups-routing.module';

import { FollowupsPage } from './followups.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FollowupsPageRoutingModule
  ],
  declarations: [FollowupsPage]
})
export class FollowupsPageModule {}
