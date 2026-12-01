import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '../../core/cart.store';
import { EventsService } from '../../core/events.service';
import { Tab } from '../../shared/tabs/tab';
import { TabGroup } from '../../shared/tabs/tab-group';
@Component({
  selector: 'app-event-details',
  imports: [CommonModule, RouterLink, DatePipe, TabGroup, Tab],
  styleUrl: './event-details.css',
  template: `
    <a routerLink="/" class="back-link">Back to events</a>

    @if (eventResource.isLoading()) {
      <p class="state-panel" role="status">Loading event details…</p>
    }

    @if (eventResource.error()) {
      <p class="state-panel state-panel--error" role="status">Event not found.</p>
    }

    @if (eventResource.hasValue()) {
      @let event = eventResource.value()!;

      <div class="md:col-span-2 space-y-4">
        <h1 class="text-4xl font-bold text-gray-900">{{ event.title }}</h1>
        <p class="text-gray-500 text-lg">
          {{ event.date | date: 'fullDate' }} • {{ event.location }}
        </p>

        <app-tab-group label="Event details">
          <app-tab label="Overview">
            <p class="text-gray-700 leading-relaxed text-lg">{{ event.description }}</p>
          </app-tab>

          <app-tab label="Venue">
            <p class="mb-4 text-gray-600">Location: {{ event.location }}</p>

            @defer (hydrate on viewport) {
              <div class="h-64 bg-gray-200 rounded relative">
                <img
                  src="/images/venue-map.png"
                  alt="Venue map"
                  class="object-cover w-full h-full"
                />
              </div>
            } @placeholder {
              <div class="h-64 bg-gray-100 flex items-center justify-center">Loading Map...</div>
            }
          </app-tab>

          <app-tab label="Speakers">
            @if (event.speakers.length > 0) {
              <ul class="space-y-3">
                @for (speaker of event.speakers; track speaker) {
                  <li class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div
                      class="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold"
                    >
                      {{ speaker.charAt(0) }}
                    </div>
                    <span class="text-gray-700 font-medium">{{ speaker }}</span>
                  </li>
                }
              </ul>
            } @else {
              <div class="p-4 bg-yellow-50 text-yellow-800 rounded">Speaker list coming soon.</div>
            }
          </app-tab>
        </app-tab-group>

        <button
          (click)="addToCart()"
          [disabled]="cartStore.isPending()"
          class="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 shadow-lg transition active:scale-95 disabled:opacity-50 disabled:cursor-wait"
        >
          @if (cartStore.isPending()) {
            Syncing...
          } @else {
            Buy Ticket
          }
        </button>
      </div>
    }
  `,
})
export class EventDetails {
  private readonly eventsService = inject(EventsService);
  readonly cartStore = inject(CartStore);

  readonly id = input.required<string>();
  readonly eventResource = this.eventsService.getEventResource(this.id);

  addToCart() {
    this.cartStore.addToCart({ eventId: this.id() });
  }
}
