'use client';
import { useState } from 'react';
import { buildAddProjectXDR } from '@/lib/reef';
import { submitSignedXDR, pollTransaction } from '@/lib/payment';
import { NETWORK_PASSPHRASE } from '@/lib/stellar';

interface Props {
  userAddress: string;
  onAdded: () => void;
}

export default function AddReef({ userAddress, onAdded }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    owner: userAddress,
    gps: '',
    species: '',
    photo: '',
    target: '1000',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const xdr = await buildAddProjectXDR(
        form.owner, // Use the address from the form, not just the sender
        form.gps,
        form.species,
        form.photo,
        Number(form.target),
      );
      const freighter = await import('@stellar/freighter-api');
      const signed = await freighter.signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address: userAddress,
      });
      if (signed.error) throw new Error(String(signed.error));
      const hash = await submitSignedXDR(signed.signedTxXdr);
      await pollTransaction(hash);
      setIsOpen(false);
      setForm({ owner: userAddress, gps: '', species: '', photo: '', target: '1000' });
      onAdded();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-lg border-2 border-dashed border-gray-300 p-4 text-center hover:border-indigo-400 hover:bg-indigo-50/30 group"
      >
        <div className="mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-400 group-hover:bg-indigo-100 group-hover:text-indigo-600">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-600 group-hover:text-indigo-600">Register New Reef Fragment</p>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 font-bold text-gray-900">New Restoration Project</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase text-gray-400">Owner Address (Recipient)</label>
          <input
            placeholder="G..."
            value={form.owner}
            onChange={(e) => setForm({ ...form, owner: e.target.value })}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 font-mono"
          />
        </div>
        <input
          placeholder="GPS (e.g. 9.30, 123.30)"
          value={form.gps}
          onChange={(e) => setForm({ ...form, gps: e.target.value })}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
        <input
          placeholder="Species (e.g. Staghorn Coral)"
          value={form.species}
          onChange={(e) => setForm({ ...form, species: e.target.value })}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
        <input
          placeholder="Photo URL"
          value={form.photo}
          onChange={(e) => setForm({ ...form, photo: e.target.value })}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />
        <input
          type="number"
          placeholder="Target XLM"
          value={form.target}
          onChange={(e) => setForm({ ...form, target: e.target.value })}
          required
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
        />

        {error && <p className="text-xs text-red-500">{error}</p>}

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="flex-1 rounded-lg border border-gray-300 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex-1 rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Registering...' : 'Register'}
          </button>
        </div>
      </form>
    </div>
  );
}
