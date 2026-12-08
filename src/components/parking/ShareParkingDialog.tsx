import React, { useState } from 'react';
import { Check, Copy, Link2, ShieldOff } from 'lucide-react';
import { ModalDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { formatDateTime } from '@/lib/utils';
import type { ParkingSession } from '@/types/parking';

export const ShareParkingDialog: React.FC<{
  session: ParkingSession | null;
  onClose: () => void;
  onCreateShare: (id: string, hours: number) => Promise<{ shareToken: string; shareExpiresAt: string }>;
  onRevokeShare: (id: string) => Promise<void>;
}> = ({ session, onClose, onCreateShare, onRevokeShare }) => {
  const [hours, setHours] = useState(4);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) return null;

  const shareUrl = session.share_token
    ? `${window.location.origin}/share/${session.share_token}`
    : null;

  const handleGenerate = async () => {
    setBusy(true);
    setError(null);
    try {
      await onCreateShare(session.id, hours);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create share link.');
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    setBusy(true);
    setError(null);
    try {
      await onRevokeShare(session.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to revoke share link.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ModalDialog
      open={Boolean(session)}
      onClose={onClose}
      title="Share Parking Location"
      subtitle="Generate a temporary link so friends or family can find your vehicle. You can revoke it anytime."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        {error && (
          <div role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {shareUrl ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                Active Share Link
              </p>
              <p className="mt-1 break-all font-mono text-xs text-slate-700 dark:text-slate-200">
                {shareUrl}
              </p>
              {session.share_expires_at && (
                <p className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                  Expires: {formatDateTime(session.share_expires_at)}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button className="flex-1" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              <Button variant="outlineDanger" onClick={handleRevoke} disabled={busy}>
                <ShieldOff className="h-4 w-4" />
                Revoke
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="share-expiry"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Link Expiry Duration
              </label>
              <Select
                id="share-expiry"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
              >
                <option value={1}>1 hour</option>
                <option value={4}>4 hours</option>
                <option value={12}>12 hours</option>
                <option value={24}>24 hours</option>
              </Select>
            </div>
            <Button className="w-full" onClick={handleGenerate} disabled={busy}>
              <Link2 className="h-4 w-4" />
              {busy ? 'Generating...' : 'Generate Temporary Share Link'}
            </Button>
          </div>
        )}
      </div>
    </ModalDialog>
  );
};
