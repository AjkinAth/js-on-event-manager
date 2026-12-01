import {
  Component,
  contentChildren,
  effect,
  ElementRef,
  inject,
  input,
  viewChildren,
} from '@angular/core';
import { Tab } from './tab';
import { TabState } from './tab-state';

@Component({
  selector: 'app-tab-group',
  providers: [TabState],
  template: `
    <div
      role="tablist"
      [attr.aria-label]="label()"
      class="border-b border-gray-200 flex flex-wrap gap-4"
    >
      @for (tab of tabs(); track tab.label()) {
        <button
          #tabButton
          type="button"
          role="tab"
          [id]="tab.buttonId"
          [attr.aria-controls]="tab.panelId"
          [attr.aria-selected]="tab.isActive()"
          [tabIndex]="tab.isActive() ? 0 : -1"
          (keydown)="navigate($event, $index)"
          (click)="activate(tab.label())"
          class="px-4 py-2 border-b-2 transition-colors font-medium"
          [class.border-blue-600]="state.activeTab() === tab.label()"
          [class.text-blue-600]="state.activeTab() === tab.label()"
          [class.border-transparent]="state.activeTab() !== tab.label()"
        >
          {{ tab.label() }}
        </button>
      }
    </div>

    <ng-content />
  `,
})
export class TabGroup {
  readonly label = input('Tabs');
  readonly state = inject(TabState);
  readonly tabs = contentChildren(Tab);
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  constructor() {
    effect(() => {
      const allTabs = this.tabs();
      if (allTabs.length > 0 && !this.state.activeTab()) {
        this.state.activate(allTabs[0].label());
      }
    });
  }

  activate(label: string) {
    this.state.activate(label);
  }

  protected navigate(event: KeyboardEvent, index: number) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tabs = this.tabs();
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
        next = (index + 1) % tabs.length;
        break;
      case 'ArrowLeft':
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.activate(tabs[next].label());
    this.buttons()[next].nativeElement.focus();
  }
}
