import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expect, it, vi } from 'vitest';
import { CartStore } from '../../core/cart.store';
import { API_URL } from '../../core/tokens';
import { EventList } from './event-list';

it('refreshes the ticket count after deleting an event while a purchase is in flight', async () => {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: API_URL, useValue: '/api' },
    ],
  });
  const fixture = TestBed.createComponent(EventList);
  const cart = TestBed.inject(CartStore);
  const http = TestBed.inject(HttpTestingController);
  fixture.detectChanges();
  http.expectOne({ method: 'GET', url: '/api/events' }).flush([]);
  http
    .expectOne({ method: 'GET', url: '/api/tickets' })
    .flush([{ id: 'existing', eventId: 'old-event' }]);
  await fixture.whenStable();
  cart.addToCart({ eventId: 'other-event' });
  const purchase = http.expectOne({ method: 'POST', url: '/api/tickets' });
  expect(cart.count()).toBe(2);

  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  try {
    fixture.componentInstance.deleteEvent('old-event');
  } finally {
    confirm.mockRestore();
  }
  http.expectOne({ method: 'DELETE', url: '/api/events/old-event' }).flush({});
  http.expectNone({ method: 'GET', url: '/api/tickets' });
  purchase.flush({ id: 'new', eventId: 'other-event' });

  http
    .expectOne({ method: 'GET', url: '/api/tickets' })
    .flush([{ id: 'new', eventId: 'other-event' }]);
  expect(cart.ticketIds()).toEqual(['other-event']);
  expect(cart.count()).toBe(1);
  fixture.detectChanges();
  http.expectOne({ method: 'GET', url: '/api/events' }).flush([]);
  http.verify();
});
