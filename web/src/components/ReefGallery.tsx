'use client';
import { useState, useEffect, useCallback } from 'react';
import { listProjects, ReefProject } from '@/lib/reef';
import ReefCard from './ReefCard';
import AddReef from './AddReef';

interface Props {
  userAddress: string | null;
}

export default function ReefGallery({ userAddress }: Props) {
  const [projects, setProjects] = useState<ReefProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listProjects();
      setProjects(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <div className="mt-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Reef Gallery</h2>
          <p className="text-sm text-gray-500">Fund verifiable coral growth on-chain.</p>
        </div>
        <button
          onClick={refresh}
          className="text-xs text-indigo-600 hover:underline font-medium"
        >
          Refresh Gallery
        </button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {projects.map((p) => (
            <ReefCard
              key={p.id}
              project={p}
              userAddress={userAddress}
              onRefresh={refresh}
            />
          ))}
          {userAddress && <AddReef userAddress={userAddress} onAdded={refresh} />}
        </div>
      )}

      {!loading && projects.length === 0 && !userAddress && (
        <div className="rounded-xl border border-dashed border-gray-300 py-12 text-center text-gray-400">
          No projects found. Connect your wallet to register the first reef!
        </div>
      )}

      {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
    </div>
  );
}
