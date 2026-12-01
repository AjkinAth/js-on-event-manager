import { ComponentHarness } from '@angular/cdk/testing';

export class EventCardHarness extends ComponentHarness {
  static hostSelector = 'app-event-card';

  private readonly getTitleElement = this.locatorFor('h3');
  private readonly getLikeButton = this.locatorFor('button[aria-pressed]');

  async getTitleText(): Promise<string> {
    const title = await this.getTitleElement();
    return title.text();
  }

  async clickLike(): Promise<void> {
    const button = await this.getLikeButton();
    await button.click();
  }

  async getLikeButtonText(): Promise<string> {
    const button = await this.getLikeButton();
    return button.text();
  }
}
