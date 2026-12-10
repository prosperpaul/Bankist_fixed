'use client';

import NotFoundPage from '@/components/NotFoundPage';

export default function NotFound() {
  const goHome = () => {
    if (typeof window !== 'undefined') window.location.href = '/';
  };
  const noop = () => {};

  return (
    <NotFoundPage
      onGoHome={goHome}
      onContactSupport={noop}
      onSearchHelp={noop}
    />
  );
}
