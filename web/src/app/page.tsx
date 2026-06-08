'use client';
import { useState, useCallback } from 'react';
import { useWallet } from '@/hooks/useWallet';
import ConnectWallet from '@/components/ConnectWallet';
import FundAccount from '@/components/FundAccount';
import AddTrustline from '@/components/AddTrustline';
import BalanceCard from '@/components/BalanceCard';
import SendPayment from '@/components/SendPayment';
import SavingsGoal from '@/components/SavingsGoal';
import ReefGallery from '@/components/ReefGallery';

export default function Home() {
  const wallet = useWallet();
  const { publicKey, connecting } = wallet;
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  return (
    <main className="min-h-screen w-full bg-gray-50">
      <div className="mx-auto max-w-lg px-4 py-12">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Coral Stellar</h1>
            <p className="text-sm text-gray-500">
              Verifiable Reef Restoration · Testnet
            </p>
          </div>
          <ConnectWallet {...wallet} />
        </header>

        {!publicKey && !connecting && (
          <div className="rounded-xl border border-gray-200 bg-white py-12 text-center text-gray-500 shadow-sm">
            <p className="mb-2 font-medium">Connect your Freighter wallet to fund a reef.</p>
            <p className="text-sm">
              Switch to **Test Net** in the extension.
            </p>
          </div>
        )}

        {publicKey && (
          <>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <FundAccount publicKey={publicKey} onFunded={refresh} />
              <AddTrustline publicKey={publicKey} onDone={refresh} />
            </div>
            <BalanceCard publicKey={publicKey} refreshKey={refreshKey} />
          </>
        )}

        {/* The Reef Gallery is our main impact showcase */}
        <ReefGallery userAddress={publicKey} />

        <footer className="mt-16 text-center text-xs text-gray-400">
          Built for the StellarX PH workshop · Verifiable Impact Tracking
        </footer>
      </div>
    </main>
  );
}
