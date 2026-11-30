'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function EmailCopyButton({
  email = 'nijoow1127@gmail.com',
  className = '',
}: {
  email?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>(
    'idle',
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  async function copyEmail() {
    if (timer.current) clearTimeout(timer.current);
    setStatus('copying');
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
      timer.current = setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('error');
    }
  }
  let statusMessage = '';
  if (status === 'copied') statusMessage = '이메일 주소가 복사되었습니다.';
  if (status === 'error')
    statusMessage = `복사하지 못했습니다. 주소를 직접 선택해 주세요: ${email}`;
  const label = status === 'copied' ? '이메일 주소 복사됨' : '이메일 주소 복사';
  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={copyEmail}
        disabled={status === 'copying'}
        aria-label={label}
        title={label}
        className={`text-ink-muted hover:text-ink-primary focus-visible:ring-brand-lavender inline-flex size-9 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-white/10 focus-visible:ring-2 disabled:opacity-60 ${className}`.trim()}
      >
        {status === 'copied' ? (
          <Check size={16} className="shrink-0" aria-hidden />
        ) : (
          <Copy size={16} className="shrink-0" aria-hidden />
        )}
      </button>
      <span
        role="status"
        className={
          status === 'error'
            ? 'text-ink-secondary ml-1 max-w-56 text-xs'
            : 'sr-only'
        }
      >
        {statusMessage}
      </span>
    </span>
  );
}
