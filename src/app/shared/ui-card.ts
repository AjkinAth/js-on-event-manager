import { Component } from '@angular/core';

@Component({
  selector: 'app-ui-card',
  host: {
    class: 'flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-md transition-shadow duration-300 hover:shadow-xl',
  },
  template: `
    <div class="border-b border-gray-100">
      <ng-content select="[card-header]" />
    </div>
    <div class="grow p-6">
      <ng-content />
    </div>
    <div class="border-t border-gray-100 bg-gray-50 p-4">
      <ng-content select="[card-footer]" />
    </div>
  `,
})
export class UiCard {}
