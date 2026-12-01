import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from './event-card';
import { EventCardHarness } from './event-card.harness';

describe('EventCard', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [EventCard],
      providers: [provideRouter([])],
    });

    const fixture = TestBed.createComponent(EventCard);
    fixture.componentRef.setInput('id', '1');
    fixture.componentRef.setInput('title', 'Test Event');
    fixture.componentRef.setInput('image', 'img.jpg');
    return fixture;
  }

  it('updates the favorite state when the Like button is clicked', async () => {
    const fixture = setup();
    await fixture.whenStable();
    const button: HTMLButtonElement = fixture.debugElement.query(
      By.css('button[aria-pressed]'),
    ).nativeElement;

    expect(fixture.componentInstance.isFavorite()).toBe(false);
    button.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.isFavorite()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('computes the number of days until the event', ({ onTestFinished }) => {
    vi.setSystemTime(new Date('2026-03-26T12:00:00Z'));
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const fixture = setup();
    fixture.componentRef.setInput('date', '2026-03-31T12:00:00Z');

    expect(fixture.componentInstance.daysUntil()).toBe(5);
  });

  it('toggles the Like button in both directions through the harness', async () => {
    const fixture = setup();
    const card = await TestbedHarnessEnvironment.harnessForFixture(fixture, EventCardHarness);

    expect(await card.getTitleText()).toBe('Test Event');
    expect(await card.getLikeButtonText()).toContain('♡');
    await card.clickLike();
    expect(await card.getLikeButtonText()).toContain('♥');
    await card.clickLike();
    expect(await card.getLikeButtonText()).toContain('♡');
  });
});
