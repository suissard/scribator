import * as D from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}

export function Dialog({ open, onOpenChange, title, description, children, wide }: Props) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <D.Content
          aria-describedby={undefined}
          className={`fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100vw-1.5rem)] -translate-x-1/2 -translate-y-1/2 overflow-x-hidden overflow-y-auto rounded-lg bg-card p-4 shadow-xl sm:w-[calc(100vw-2rem)] sm:p-6 ${wide ? 'max-w-3xl' : 'max-w-md'}`}
        >
          <D.Title className="pr-9 text-lg font-semibold wrap-anywhere">{title}</D.Title>
          {description && <D.Description className="mt-1 text-sm text-muted wrap-anywhere">{description}</D.Description>}
          <D.Close className="absolute right-3 top-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-accent-soft/60 hover:text-ink" aria-label="Fermer">
            <X size={18} />
          </D.Close>
          <div className="mt-4 min-w-0">{children}</div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
