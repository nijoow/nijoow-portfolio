'use client';

import SubTitle from '@/components/SubTitle/SubTitle';
import { PersonalInterests } from './PersonalInterests';
import { useInView } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useRef } from 'react';

const ActivityCards = dynamic(() => import('./ActivityCards'));

export function LivePersonality() {
  const ref = useRef<HTMLDivElement>(null);
  const nearby = useInView(ref, { margin: '320px', once: true });
  return (
    <section className="w-full">
      <SubTitle
        tone="quiet"
        eyebrow="Life & Work"
        title="요즘의 기록과 좋아하는 것들"
      />
      <div
        ref={ref}
        className="activity-cards grid min-h-[49rem] grid-cols-1 items-stretch gap-4 lg:min-h-96 lg:grid-cols-2"
      >
        {nearby ? <ActivityCards /> : null}
      </div>
      <PersonalInterests />
    </section>
  );
}
