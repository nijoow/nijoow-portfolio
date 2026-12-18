'use client';

import { useAppearance } from '@/context/AppearanceProvider';
import {
  REDUCED_MOTION_MEDIA_QUERY,
  useMediaQuery,
} from '@/hooks/useMediaQuery';
import { Play, Sparkles, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import SignaturePlaceholder from './SignaturePlaceholder';
import {
  detectSignatureQuality,
  prefersStaticSignature,
  type SignatureQuality,
} from './signatureQuality';

const Scene = dynamic(() => import('./SignatureExperience'), { ssr: false });
const controlClass =
  'focus-visible:ring-brand-lavender text-ink-heading inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 text-xs font-bold hover:bg-surface-elevated focus-visible:ring-2';

class SceneBoundary extends Component<{
  children: ReactNode;
  onFailure: () => void;
}> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onFailure();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useSceneVisibility(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    let onScreen = false;
    const update = () => setVisible(onScreen && !document.hidden);
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      update();
    });
    observer.observe(ref.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);
  return visible;
}

export default function SignatureExperienceDynamic() {
  const card = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = useSceneVisibility(card);
  const reduced = useMediaQuery(REDUCED_MOTION_MEDIA_QUERY);
  const { motion } = useAppearance();
  const enabled = motion && !reduced;
  const [quality, setQuality] = useState<SignatureQuality | null>(null);
  const [requested, setRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(false);
  const [run, setRun] = useState(0);
  const [burst, setBurst] = useState(0);
  const markReady = useCallback(() => setReady(true), []);
  const close = useCallback(() => {
    dialog.current?.close();
    setIntro(false);
  }, []);
  const fail = useCallback(() => {
    close();
    setQuality('fallback');
  }, [close]);

  useEffect(() => {
    if (!enabled || !visible || quality !== null) return;
    const detect = () => {
      if (
        !window.WebGL2RenderingContext ||
        !window.WebGLRenderingContext ||
        !dialog.current?.showModal
      )
        setQuality('fallback');
      else
        setQuality(prefersStaticSignature() ? 'low' : detectSignatureQuality());
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(detect, { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(detect, 300);
    return () => clearTimeout(id);
  }, [enabled, visible, quality]);

  const available = enabled && quality !== null && quality !== 'fallback';
  const load = available && (quality !== 'low' || requested);
  useEffect(() => {
    if (!load || ready || (!visible && !intro)) return;
    const timeout = setTimeout(fail, 10000);
    return () => clearTimeout(timeout);
  }, [load, ready, visible, intro, fail]);

  useEffect(() => {
    if (!intro) return;
    const exitWhenHidden = () => {
      if (document.hidden) close();
    };
    document.addEventListener('visibilitychange', exitWhenHidden);
    const duration = ready ? 3400 : 6000;
    const timeout = setTimeout(close, enabled ? duration : 0);
    return () => {
      document.removeEventListener('visibilitychange', exitWhenHidden);
      clearTimeout(timeout);
    };
  }, [intro, ready, enabled, close]);

  useEffect(() => {
    if (!intro || quality !== 'low' || requested) return;
    // Present a dismissible dialog before starting the synchronous GPU probe.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (detectSignatureQuality() === 'fallback') fail();
        else setRequested(true);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [intro, quality, requested, fail]);

  const open = () => {
    dialog.current?.showModal();
    setRun((prev) => prev + 1);
    setIntro(true);
  };
  return (
    <section
      aria-label="nijoow 시그니처 로고"
      data-intro-state={intro ? 'intro' : 'hero'}
      className="relative mb-10 h-[240px] w-full overflow-hidden rounded-3xl border border-white/10 bg-black sm:h-[400px]"
    >
      <SignaturePlaceholder showLogo={!load || !ready || intro} />
      <div
        ref={card}
        className="absolute inset-0"
        onContextMenu={(event) => {
          if (!load || !ready) return;
          event.preventDefault();
          setBurst((prev) => prev + 1);
        }}
      />
      {available ? (
        <div className="absolute right-3 bottom-4 z-10 flex gap-1.5 sm:right-7 sm:bottom-6">
          {ready ? (
            <button
              type="button"
              className={controlClass}
              aria-label="파티클 흩기"
              title="파티클 흩기"
              onClick={() => setBurst((prev) => prev + 1)}
            >
              <Sparkles size={15} />
            </button>
          ) : null}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={open}
            className={controlClass}
          >
            <Play size={13} aria-hidden />
            인트로 보기
          </button>
        </div>
      ) : null}
      <dialog
        ref={dialog}
        aria-label="nijoow 인트로"
        className="signature-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-black p-0 text-white backdrop:bg-black"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        {!ready ? (
          <span
            role="status"
            className="absolute inset-0 grid place-items-center text-sm"
          >
            인트로 준비 중…
          </span>
        ) : null}
        <button
          type="button"
          className={controlClass + ' absolute top-5 right-4 z-10'}
          onClick={close}
        >
          <X size={16} aria-hidden />
          인트로 닫기
        </button>
      </dialog>
      {load ? (
        <SceneBoundary onFailure={fail}>
          <Scene
            card={card}
            dialog={dialog}
            quality={quality}
            intro={intro}
            run={run}
            burst={burst}
            visible={visible || intro}
            onReady={markReady}
            onFailure={fail}
          />
        </SceneBoundary>
      ) : null}
    </section>
  );
}
