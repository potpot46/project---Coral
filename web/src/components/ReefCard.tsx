'use client';
import { useState } from 'react';
import { ReefProject, buildDonateXDR, buildUpdatePhotoXDR } from '@/lib/reef';
import { submitSignedXDR, pollTransaction } from '@/lib/payment';
import { NETWORK_PASSPHRASE } from '@/lib/stellar';

interface Props {
  project: ReefProject;
  userAddress: string | null;
  onRefresh: () => void;
}

export default function ReefCard({ project, userAddress, onRefresh }: Props) {
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showUpdate, setShowUpdate] = useState(false);
  const [newPhoto, setNewPhoto] = useState('');

  const isOwner = userAddress === project.owner;
  const pct = Math.min(100, Math.round((project.raised / project.target) * 100));

  const handleDonate = async () => {
    if (!userAddress) return;
    setBusy(true);
    setError('');
    try {
      const xdr = await buildDonateXDR(userAddress, project.id, Number(amount));
      const freighter = await import('@stellar/freighter-api');
      const signed = await freighter.signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address: userAddress,
      });
      if (signed.error) throw new Error(String(signed.error));
      const hash = await submitSignedXDR(signed.signedTxXdr);
      await pollTransaction(hash);
      setAmount('');
      onRefresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePhoto = async () => {
    if (!userAddress) return;
    setBusy(true);
    setError('');
    try {
      const xdr = await buildUpdatePhotoXDR(userAddress, project.id, newPhoto);
      const freighter = await import('@stellar/freighter-api');
      const signed = await freighter.signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address: userAddress,
      });
      if (signed.error) throw new Error(String(signed.error));
      const hash = await submitSignedXDR(signed.signedTxXdr);
      await pollTransaction(hash);
      setNewPhoto('');
      setShowUpdate(false);
      onRefresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-48 w-full bg-gray-100">
        <img
          src={project.photo_url || '/globe.svg'}
          alt={project.species}
          className="h-full w-full object-cover"
          onError={(e) => (e.currentTarget.src = 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=800&q=80')}
        />
        <div className="absolute top-2 right-2 rounded-full bg-black/50 px-2 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
          ID: {project.id}
        </div>
      </div>

      <div className="p-5">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">{project.species}</h3>
          <span className="text-xs text-indigo-600 font-medium">Verified</span>
        </div>
        <p className="mb-1 text-xs text-gray-500">📍 {project.gps}</p>
        <div className="mb-4 space-y-0.5">
          <p className="text-[10px] text-gray-400 font-semibold uppercase">Project Owner</p>
          <p className="text-[10px] font-mono text-gray-500 truncate bg-gray-50 p-1 rounded" title={project.owner}>
            {project.owner}
          </p>
        </div>

        <div className="mb-2 flex justify-between text-xs font-medium text-gray-700">
          <span>{project.raised} / {project.target} XLM</span>
          <span>{pct}%</span>
        </div>
        <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>

        {userAddress && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Amt"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-20 rounded-lg border border-gray-300 px-2 py-1.5 text-sm outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleDonate}
                disabled={busy || !amount}
                className="flex-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
              >
                {busy ? '...' : 'Donate'}
              </button>
            </div>

            {isOwner && (
              <div className="border-t border-gray-100 pt-3">
                {!showUpdate ? (
                  <button
                    onClick={() => setShowUpdate(true)}
                    className="text-xs text-gray-400 hover:text-indigo-600 underline"
                  >
                    Update Progress Photo
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="New photo URL"
                      value={newPhoto}
                      onChange={(e) => setNewPhoto(e.target.value)}
                      className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-xs outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={handleUpdatePhoto}
                      disabled={busy || !newPhoto}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Save
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {error && <p className="mt-2 text-[10px] text-red-500">{error}</p>}
      </div>
    </div>
  );
}
