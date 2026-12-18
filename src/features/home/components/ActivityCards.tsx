'use client';

import { QueryProvider } from '@/context/QueryProvider';
import { GithubActivity } from './GithubActivity';
import { RecentlyPlayedMusic } from './RecentlyPlayedMusic';

export default function ActivityCards() {
  return (
    <QueryProvider>
      <div className="flex min-w-0 flex-col gap-2">
        <RecentlyPlayedMusic />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <GithubActivity />
      </div>
    </QueryProvider>
  );
}
