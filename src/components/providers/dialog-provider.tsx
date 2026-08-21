'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ConfirmDialog,
  type DialogVariant,
} from '@/components/common/confirm-dialog';

type ConfirmOptions = {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: DialogVariant;
};

type AlertOptions = {
  title?: string;
  description: string;
  confirmLabel?: string;
  variant?: DialogVariant;
};

type DialogContextValue = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  alert: (options: AlertOptions) => Promise<void>;
};

const DialogContext = createContext<DialogContextValue | null>(null);

type DialogState = {
  mode: 'confirm' | 'alert';
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  variant: DialogVariant;
};

export function DialogProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const close = useCallback((value: boolean) => {
    resolverRef.current?.(value);
    resolverRef.current = null;
    setDialog(null);
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        mode: 'confirm',
        title: options.title,
        description: options.description,
        confirmLabel: options.confirmLabel ?? 'Confirm',
        cancelLabel: options.cancelLabel ?? 'Cancel',
        variant: options.variant ?? 'danger',
      });
    });
  }, []);

  const alert = useCallback((options: AlertOptions) => {
    return new Promise<void>((resolve) => {
      resolverRef.current = () => resolve();
      setDialog({
        mode: 'alert',
        title: options.title ?? 'Notice',
        description: options.description,
        confirmLabel: options.confirmLabel ?? 'OK',
        cancelLabel: 'Cancel',
        variant: options.variant ?? 'info',
      });
    });
  }, []);

  const value = useMemo(
    () => ({
      confirm,
      alert,
    }),
    [confirm, alert],
  );

  return (
    <DialogContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={Boolean(dialog)}
        title={dialog?.title ?? ''}
        description={dialog?.description ?? ''}
        confirmLabel={dialog?.confirmLabel}
        cancelLabel={dialog?.cancelLabel}
        variant={dialog?.variant}
        showCancel={dialog?.mode === 'confirm'}
        onCancel={() => close(false)}
        onConfirm={() => close(true)}
      />
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error('useDialog must be used within DialogProvider.');
  }

  return context;
}
