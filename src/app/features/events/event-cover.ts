import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';
import { hasResponsiveCover } from '../../core/event-image-loader';

@Component({
  selector: 'app-event-cover',
  imports: [NgOptimizedImage],
  styles: `
    :host {
      position: relative;
      display: block;
    }
    img {
      object-fit: cover;
      border-radius: inherit;
    }
  `,
  template: `
    @if (hasResponsiveCover(src())) {
      <img
        [ngSrc]="src()"
        ngSrcset="500w, 1000w"
        [sizes]="sizes()"
        fill
        [priority]="priority()"
        alt=""
      />
    } @else {
      <img [ngSrc]="src()" disableOptimizedSrcset fill [priority]="priority()" alt="" />
    }
  `,
})
export class EventCover {
  readonly src = input.required<string>();
  readonly sizes = input.required<string>();
  readonly priority = input(false);
  protected readonly hasResponsiveCover = hasResponsiveCover;
}
