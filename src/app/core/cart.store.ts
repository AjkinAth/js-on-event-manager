import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { BehaviorSubject, EMPTY, exhaustMap, first, pipe, switchMap, tap } from 'rxjs';
import {
  setError,
  setFulfilled,
  setPending,
  withRequestStatus,
} from '../core/store-features/request-status.feature';
import { TICKETS_URL } from './tokens';

interface TicketEntry {
  id: string;
  eventId: string;
}

type CartState = {
  ticketIds: string[];
};

export const CartStore = signalStore(
  { providedIn: 'root' },
  withState<CartState>({ ticketIds: [] }),
  withRequestStatus(),
  withComputed(({ ticketIds }) => ({
    count: () => ticketIds().length,
  })),
  withMethods((store) => {
    const http = inject(HttpClient);
    const ticketsUrl = inject(TICKETS_URL);
    const purchasePending = new BehaviorSubject(false);

    return {
      load: rxMethod<void>(
        pipe(
          switchMap(() => purchasePending.pipe(first((pending) => !pending))),
          tap(() => patchState(store, setPending())),
          switchMap(() =>
            http.get<TicketEntry[]>(ticketsUrl, { transferCache: false }).pipe(
              tapResponse({
                next: (tickets) =>
                  patchState(store, { ticketIds: tickets.map((t) => t.eventId) }, setFulfilled()),
                error: (err: any) => patchState(store, setError(err.message)),
              }),
            ),
          ),
        ),
      ),
      addToCart: rxMethod<{ eventId: string }>(
        pipe(
          exhaustMap(({ eventId }) => {
            if (store.isPending()) return EMPTY;
            purchasePending.next(true);
            patchState(
              store,
              (state) => ({ ticketIds: [...state.ticketIds, eventId] }),
              setPending(),
            );
            return http.post(ticketsUrl, { eventId }).pipe(
              tapResponse({
                next: () => {
                  patchState(store, setFulfilled());
                  console.log('Transaction Confirmed');
                },
                error: (err: any) => {
                  console.error('Transaction Failed - Rolling Back');
                  patchState(
                    store,
                    (state) => {
                      const index = state.ticketIds.lastIndexOf(eventId);
                      if (index === -1) return state;

                      const newIds = [...state.ticketIds];
                      newIds.splice(index, 1);
                      return { ticketIds: newIds };
                    },
                    setError(err.message),
                  );
                },
                finalize: () => purchasePending.next(false),
              }),
            );
          }),
        ),
      ),
    };
  }),
  withHooks({
    onInit(store) {
      store.load();
    },
  }),
);
