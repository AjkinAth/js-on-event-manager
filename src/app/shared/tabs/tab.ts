import { Component, computed, inject, InjectionToken, input } from '@angular/core';
import { TabState } from './tab-state';

const nextTabId = new InjectionToken<() => number>('Next tab ID', {
  providedIn: 'root',
  factory: () => {
    let id = 0;
    return () => id++;
  },
});

@Component({
  selector: 'app-tab',
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[id]': 'panelId',
    '[attr.aria-labelledby]': 'buttonId',
    '[hidden]': '!isActive()',
  },
  template: `
    @if (isActive()) {
      <div class="py-6 animate-in fade-in duration-300">
        <ng-content />
      </div>
    }
  `,
})
export class Tab {
  private readonly state = inject(TabState);
  readonly panelId = `tab-panel-${inject(nextTabId)()}`;
  readonly buttonId = `${this.panelId}-button`;

  readonly label = input.required<string>();

  readonly isActive = computed(() => this.state.activeTab() === this.label());
}
