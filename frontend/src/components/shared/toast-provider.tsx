import { ToastProvider as RadixToastProvider, ToastViewport } from '@/components/ui/toast';

export function ToastProvider() {
  return (
    <RadixToastProvider>
      <ToastViewport />
    </RadixToastProvider>
  );
}
