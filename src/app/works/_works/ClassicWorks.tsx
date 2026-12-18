import Section from '@/components/Section/Section';
import { WorksGallery } from '@/features/works/components/WorksGallery';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { connection } from 'next/server';

export default async function ClassicWorks() {
  // nuqs must see the incoming filters on the very first server render.
  await connection();
  return (
    <Section>
      <div className="mb-2 flex w-full flex-col gap-1.5">
        <h1 className="text-3xl font-bold sm:text-4xl">Works</h1>
        <p className="text-ink-muted text-sm">
          다양한 프로젝트들을 소개합니다.
        </p>
        <div className="from-brand-muted/45 mt-3 h-px w-full bg-linear-to-r to-transparent" />
      </div>
      <NuqsAdapter>
        <WorksGallery />
      </NuqsAdapter>
    </Section>
  );
}
