import React, { useEffect, useState, useCallback } from 'react';
import { Database, Download, RefreshCw, ShieldCheck, RotateCcw, HardDrive, CheckCircle2, Clock } from 'lucide-react';

interface BackupInfo {
  fileName: string;
  sizeBytes: number;
  createdAt: string;
  counts?: {
    products: number;
    orders: number;
    licenseKeys: number;
    resellers: number;
    walletTransactions: number;
  };
}

interface BackupStatus {
  storageMode: string;
  dbSizeBytes: number;
  updatedAt: string | null;
  counts: {
    products: number;
    categories: number;
    coupons: number;
    banners: number;
    orders: number;
    licenseKeys: number;
    resellers: number;
    walletTransactions: number;
  };
  backups: BackupInfo[];
}

interface ServerBackupCardProps {
  addNotification: (title: string, message: string, type: 'success' | 'info' | 'warning' | 'error') => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ServerBackupCard({ addNotification }: ServerBackupCardProps) {
  const [status, setStatus] = useState<BackupStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [restoringFile, setRestoringFile] = useState<string | null>(null);
  const [confirmRestore, setConfirmRestore] = useState<string | null>(null);

  const getToken = () =>
    localStorage.getItem('admin_session_token') || localStorage.getItem('session_token') || '';

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/backups', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error('Unable to load server backup status');
      const data = await res.json();
      setStatus(data);
    } catch (err: any) {
      console.warn('[BACKUP STATUS]', err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  const handleCreateBackup = async () => {
    setCreating(true);
    try {
      const res = await fetch('/api/admin/backups/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Backup creation failed');
      addNotification('Server Backup Created', `Snapshot "${data.fileName}" saved on server.`, 'success');
      fetchStatus();
    } catch (err: any) {
      addNotification('Backup Failed', err.message || 'Could not create backup.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadBackup = async () => {
    setDownloading(true);
    try {
      const res = await fetch('/api/admin/backups/download', {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `veerait-server-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      addNotification('Backup Downloaded', 'Full server database backup downloaded.', 'success');
    } catch (err: any) {
      addNotification('Download Failed', err.message || 'Could not download backup.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleRestore = async (fileName: string) => {
    setRestoringFile(fileName);
    try {
      const res = await fetch('/api/admin/backups/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ fileName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Restore failed');
      setConfirmRestore(null);
      addNotification('Database Restored', `Restored from ${fileName}. Reloading latest data...`, 'success');
      setTimeout(() => window.location.reload(), 900);
    } catch (err: any) {
      addNotification('Restore Failed', err.message || 'Could not restore snapshot.', 'error');
    } finally {
      setRestoringFile(null);
    }
  };

  return (
    <div
      className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm max-w-3xl space-y-5"
      id="server-database-backup-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600" />
            Server Database &amp; Auto-Backup
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            All orders, license keys, B2B wallets, products, and settings are persisted on the backend server database—not just browser <code className="font-mono">localStorage</code>.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          {status?.storageMode === 'hostinger_mysql' ? 'Hostinger MySQL Live' : 'Server-Backed (MySQL Ready)'}
        </span>
      </div>

      {/* Live Record Counts */}
      {status && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: 'Products', val: status.counts.products },
            { label: 'Orders', val: status.counts.orders },
            { label: 'License Keys', val: status.counts.licenseKeys },
            { label: 'B2B Partners', val: status.counts.resellers },
            { label: 'Wallet Txs', val: status.counts.walletTransactions },
            { label: 'Categories', val: status.counts.categories },
            { label: 'Coupons', val: status.counts.coupons },
            { label: 'DB Size', val: formatBytes(status.dbSizeBytes) }
          ].map(item => (
            <div key={item.label} className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</p>
              <p className="text-sm font-black text-slate-900 font-mono mt-0.5">{item.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCreateBackup}
          disabled={creating}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <HardDrive className="w-4 h-4" />
          {creating ? 'Creating Snapshot...' : 'Create Backup Snapshot'}
        </button>

        <button
          type="button"
          onClick={handleDownloadBackup}
          disabled={downloading}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Preparing...' : 'Download Full Backup (.json)'}
        </button>

        <button
          type="button"
          onClick={fetchStatus}
          disabled={loading}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>

        {status?.updatedAt && (
          <span className="text-[10px] text-slate-500 ml-auto flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3" /> Last saved: {new Date(status.updatedAt).toLocaleString()}
          </span>
        )}
      </div>

      {/* Snapshots List */}
      <div className="border-t border-slate-100 pt-4 space-y-2.5">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
          Server Backup Snapshots ({status?.backups.length || 0})
        </h4>
        {!status || status.backups.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-3">No backup snapshots created yet. Click &quot;Create Backup Snapshot&quot; to save a restore point.</p>
        ) : (
          <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
            {status.backups.map(b => (
              <div
                key={b.fileName}
                className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono font-bold text-slate-800 truncate flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {b.fileName}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(b.createdAt).toLocaleString()} • {formatBytes(b.sizeBytes)}
                    {b.counts
                      ? ` • ${b.counts.products} products, ${b.counts.orders} orders, ${b.counts.licenseKeys} keys`
                      : ''}
                  </p>
                </div>

                {confirmRestore === b.fileName ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={restoringFile === b.fileName}
                      onClick={() => handleRestore(b.fileName)}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-black rounded-lg uppercase cursor-pointer"
                    >
                      {restoringFile === b.fileName ? 'Restoring...' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRestore(null)}
                      className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-bold rounded-lg uppercase cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRestore(b.fileName)}
                    className="px-2.5 py-1 bg-white hover:bg-amber-50 border border-slate-300 hover:border-amber-300 text-slate-700 hover:text-amber-700 text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" /> Restore
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
