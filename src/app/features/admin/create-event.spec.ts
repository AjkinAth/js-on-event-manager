import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { API_URL } from '../../core/tokens';
import { CreateEvent } from './create-event';

describe('CreateEvent', () => {
  function setup() {
    const navigate = vi.fn().mockResolvedValue(true);
    TestBed.configureTestingModule({
      imports: [CreateEvent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: '/api' },
        { provide: Router, useValue: { navigate } },
      ],
    });
    const fixture = TestBed.createComponent(CreateEvent);
    fixture.detectChanges();
    return { fixture, navigate, http: TestBed.inject(HttpTestingController) };
  }

  it('starts with the local date and time and cancels without saving', ({ onTestFinished }) => {
    vi.setSystemTime(new Date(2026, 6, 12, 18, 30));
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const { fixture, navigate, http } = setup();
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');

    expect(form.querySelector<HTMLInputElement>('input[type=datetime-local]')?.value).toBe(
      '2026-07-12T18:30',
    );
    form.querySelector<HTMLButtonElement>('.form-actions button[type=button]')!.click();

    expect(navigate).toHaveBeenCalledWith(['/']);
    http.verify();
  });

  it('submits one timestamp for overlapping requests and allows retry after failure', async () => {
    const { fixture, http } = setup();
    fixture.componentInstance.eventData.update((data) => ({
      ...data,
      title: 'Keynote',
      description: 'Opening talk',
      location: 'Main hall',
      date: '2026-07-12T18:30',
    }));
    await fixture.whenStable();
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
    form.requestSubmit();
    form.requestSubmit();

    const write = { method: 'POST', url: '/api/events' };
    const request = http.expectOne(write);
    expect(request.request.body.date).toBe(new Date(2026, 6, 12, 18, 30).toISOString());
    await fixture.whenStable();
    expect(button.disabled).toBe(true);

    request.flush({}, { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    expect(form.querySelector('[role=alert]')?.textContent).toContain('try again');
    expect(button.disabled).toBe(false);
    button.click();
    http.expectOne(write).flush({}, { status: 503, statusText: 'Unavailable' });
    http.verify();
  });
});
