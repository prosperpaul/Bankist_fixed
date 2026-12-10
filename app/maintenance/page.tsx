'use client';

import MaintenancePage from '@/components/MaintenancePage';

export default function MaintenanceRoute() {
  const mailto = () => {
    if (typeof window !== 'undefined') {
      window.location.href = 'mailto:support@bankist.com?subject=Maintenance%20question';
    }
  };
  const goHome = () => {
    if (typeof window !== 'undefined') window.location.href = '/';
  };

  return (
    <MaintenancePage
      onEmailSupport={mailto}
      onSystemStatus={goHome}
      onHelp={goHome}
    />
  );
}
