import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CartStore } from './cart.store';
import { API_URL } from './tokens';

describe('CartStore', () => {
  const ticketsUrl = '/api/tickets';

  function setup() {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_URL, useValue: '/api' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    return {
      store: TestBed.inject(CartStore),
      httpMock: TestBed.inject(HttpTestingController),
    };
  }

  it('loads ticket event IDs on initialization', () => {
    const { store, httpMock } = setup();

    const request = httpMock.expectOne({ method: 'GET', url: ticketsUrl });
    expect(store.ticketIds()).toEqual([]);
    request.flush([{ id: '100', eventId: '1' }]);

    expect(store.ticketIds()).toEqual(['1']);
    expect(store.count()).toBe(1);

    httpMock.verify();
  });

  it('rolls back an optimistic ticket addition when the purchase fails', () => {
    const { store, httpMock } = setup();

    httpMock.expectOne({ method: 'GET', url: ticketsUrl }).flush([{ id: '100', eventId: '1' }]);
    store.addToCart({ eventId: '999' });

    expect(store.ticketIds()).toEqual(['1', '999']);
    expect(store.count()).toBe(2);
    expect(store.isPending()).toBe(true);

    const request = httpMock.expectOne({ method: 'POST', url: ticketsUrl });
    expect(request.request.body).toEqual({ eventId: '999' });
    request.flush('Server Error', { status: 500, statusText: 'Server Error' });

    expect(store.ticketIds()).toEqual(['1']);
    expect(store.count()).toBe(1);
    expect(store.isPending()).toBe(false);
    expect(store.error()).toContain('Server Error');

    httpMock.verify();
  });
});
