'use client';

import { useActionState } from 'react';
import { trackOrder } from './actions';
import { OrderStatusStepper } from '@/components/storefront/OrderStatusStepper';
import { formatRupiah } from '@/lib/utils';

type State = Awaited<ReturnType<typeof trackOrder>> | null;

export default function TrackOrderForm() {
  const [state, action, pending] = useActionState<State, FormData>(async (_state, formData) => trackOrder({
    code: formData.get('code'),
    phoneLast4: formData.get('phoneLast4'),
  }), null);

  return <>
    <form className="grid gap-3" action={action}>
      <input name="code" required placeholder="Kode Pesanan" />
      <input name="phoneLast4" required maxLength={4} inputMode="numeric" placeholder="4 digit terakhir WA" />
      <button disabled={pending}>{pending ? 'Mencari...' : 'Cari Pesanan'}</button>
    </form>
    {state && 'error' in state && <p className="mt-4 text-red-700">{state.error}</p>}
    {state && 'data' in state && state.data && <section className="mt-6">
      <OrderStatusStepper status={state.data.status} />
      <p>Total: {formatRupiah(state.data.total_amount)}</p>
      <p>Kurir: {state.data.courier_name || '-'} {state.data.tracking_number || ''}</p>
    </section>}
  </>;
}
