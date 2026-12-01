import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { API_URL } from '../../core/tokens';
import { EventDetails } from './event-details';

describe('EventDetails', () => {
  it('replaces the Venue tab placeholder with the map when the deferred block completes', async () => {
    await TestBed.configureTestingModule({
      imports: [EventDetails],
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        { provide: API_URL, useValue: '/api' },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(EventDetails);
    const httpMock = TestBed.inject(HttpTestingController);

    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();

    httpMock.expectOne('/api/tickets').flush([]);
    httpMock.expectOne('/api/events/1').flush({
      id: '1',
      title: 'Test Event',
      date: '2026-01-15T12:00:00Z',
      location: 'Test Location',
      description: 'Test Description',
      speakers: [],
      image: 'test.jpg',
    });
    await fixture.whenStable();

    const host: HTMLElement = fixture.nativeElement;
    const buttons = host.querySelectorAll<HTMLButtonElement>('app-tab-group button');
    const venueTab = Array.from(buttons).find((button) => button.textContent.trim() === 'Venue');
    if (!venueTab) throw new Error('Venue tab was missing');
    venueTab.click();
    await fixture.whenStable();

    const mapSelector = 'img[src="/images/venue-map.png"]';
    expect(host.textContent).toContain('Loading Map...');
    expect(host.querySelector(mapSelector)).toBeNull();

    const [mapBlock] = await fixture.getDeferBlocks();
    await mapBlock.render(DeferBlockState.Complete);
    expect(host.querySelector(mapSelector)).not.toBeNull();
    expect(host.textContent).not.toContain('Loading Map...');
    httpMock.verify();
  });
});
