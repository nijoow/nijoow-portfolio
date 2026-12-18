import { Logo } from '@/components/Logo/Logo';
import Eyebrow from '@/components/ui/Eyebrow';

export default function SignaturePlaceholder({
  showLogo,
}: {
  showLogo: boolean;
}) {
  return (
    <>
      {showLogo ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            aria-hidden
            className="bg-brand-lavender/12 absolute size-56 rounded-full blur-3xl"
          />
          <Logo
            width={240}
            height={135}
            className="text-brand-lavender relative w-36 opacity-90 drop-shadow-2xl sm:w-60"
          />
        </div>
      ) : null}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex flex-col gap-0.5 sm:bottom-6 sm:left-7">
        <Eyebrow>Frontend Developer</Eyebrow>
        <span className="text-base font-bold text-white sm:text-2xl">
          이우진 <span className="text-ink-faint">·</span>{' '}
          <span className="text-brand-lavender">nijoow</span>
        </span>
      </div>
    </>
  );
}
