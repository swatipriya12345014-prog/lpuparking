import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ModalDialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

export const DeleteConfirmDialog: React.FC<{
  open: boolean;
  title?: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({
  open,
  title = 'Confirm Deletion',
  description,
  confirmLabel = 'Delete',
  loading = false,
  onCancel,
  onConfirm,
}) => (
  <ModalDialog open={open} onClose={onCancel} title={title} maxWidthClass="max-w-md" lightDismiss={false}>
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl bg-red-50 p-3.5 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
        <p>{description}</p>
      </div>
      <div className="flex justify-end gap-2">
        {/* Safe action autofocused per Modern Web Guidance */}
        <Button variant="secondary" autoFocus onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting...' : confirmLabel}
        </Button>
      </div>
    </div>
  </ModalDialog>
);
