import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CrmService } from '../services/crm';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: false,
})
export class TabsPage implements OnInit, OnDestroy {
  overdueCount = 0;
  private sub?: Subscription;

  constructor(private crm: CrmService) {}

  ngOnInit() {
    this.sub = this.crm.contacts$.subscribe(() => {
      this.overdueCount = this.crm.getFollowUps()
        .filter(c => this.crm.followUpStatus(c.followUpDate!) === 'overdue').length;
    });
  }

  ngOnDestroy() { this.sub?.unsubscribe(); }
}
