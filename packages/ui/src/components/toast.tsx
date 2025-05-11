'use client';

import { Button } from '@llml/ui/components/ui/button';
import { CheckCircle, Info, Warning } from '@phosphor-icons/react/dist/ssr';
import { type ExternalToast, toast as sonnerToast } from 'sonner';

type ToastProps = ExternalToast & {
  id: string | number;
  title: string;
  description?: string;
  button?: React.ComponentProps<typeof Button> & {
    label: string;
    onClick: () => void;
  };
  buttonDismiss?: boolean;
  status?: 'error' | 'info' | 'success' | 'warning';
};

function Toast({
  id,
  title,
  button,
  status,
  description,
  buttonDismiss = true,
}: ToastProps) {
  return (
    <div className="flex items-center gap-x-2 overflow-hidden rounded-xl border bg-popover px-4 py-3 pt-4 shadow-sm">
      <div className="flex flex-1 items-center">
        {status === 'error' ? (
          <Warning className="mr-3 size-4 text-primary" />
        ) : null}
        {status === 'info' ? (
          <Info className="mr-3 size-4 text-primary" />
        ) : null}
        {status === 'success' ? (
          <CheckCircle className="mr-3 size-4 text-primary" />
        ) : null}
        {status === 'warning' ? (
          <Warning className="mr-3 size-4 text-primary" />
        ) : null}
        <div className="w-full cursor-default">
          <p className="text-nowrap font-medium text-foreground text-sm">
            {title}
          </p>
          {description && (
            <p className="mt-1 text-muted-foreground text-sm">{description}</p>
          )}
        </div>
      </div>
      {button ? (
        <div className="shrink-0">
          <Button
            size="sm"
            type="button"
            variant="secondary"
            {...button}
            onClick={() => {
              button?.onClick();
              buttonDismiss && sonnerToast.dismiss(id);
            }}
          >
            {button?.label}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function toast(toast: Omit<ToastProps, 'id'>) {
  return sonnerToast.custom(
    (id) => (
      <Toast
        id={id}
        title={toast.title}
        button={toast?.button}
        status={toast?.status}
        description={toast?.description}
        buttonDismiss={toast?.buttonDismiss}
      />
    ),
    {
      ...toast,
      // position: 'top-center',
    },
  );
}

export { toast };
