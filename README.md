# Nijoow Portfolio

프론트엔드 작업물과 프로젝트 상세 과정을 정리한 개인 포트폴리오 사이트입니다.

[포트폴리오 보기](https://nijoow-portfolio.vercel.app/)

## 주요 기능

- 홈 파티클 `nijoow` 시그니처 인터랙션
- 프로젝트 카테고리 필터 및 상세 소개 페이지
- Spotify 및 GitHub 활동 내역 표시
- 이메일 문의 폼

## 기술 스택

- Next.js App Router, React, TypeScript
- Tailwind CSS, Framer Motion
- Three.js, React Three Fiber, Drei
- TanStack Query, nuqs, React Hook Form, Zod
- Vercel Analytics, Speed Insights
- Vitest, React Testing Library

## 정적 자산 갱신

일반 빌드는 저장소에 포함된 자산을 사용합니다. 원본 글꼴과 로고가 바뀔 때만 아래 과정을 실행합니다.

- 본문은 네이버 나눔스퀘어라운드를 사용한 서브셋 Portfolio Round입니다. [라이선스](src/font/OFL.txt)를 유지합니다. 본문에 글자를 추가하면 시스템 글꼴로도 표시되며, 같은 형태가 필요할 때 Python 환경에 FontTools와 Brotli를 준비한 뒤 `python3 scripts/subset-fonts.py regular.woff bold.woff2`를 실행합니다. 입력은 기존 [일반 글꼴](https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_two@1.0/NanumSquareRound.woff)과 [굵은 글꼴](https://cdn.jsdelivr.net/gh/innks/NanumSquareRound@master/NanumSquareRoundB.woff2)입니다. 제목용 빙그레체 원본은 이 과정에서 가공하지 않습니다.
- 홈 로고를 바꾸면 `node scripts/pack-logo.mjs`로 GLB의 삼각형과 정점 좌표를 추출합니다. 출력된 해시 파일명을 `src/components/Immersive/particleGeometry.worker.ts`에 반영하고 카드와 전체 화면에서 각각 확인합니다. 같은 이름으로 다른 데이터를 배포하면 장기 캐시가 이전 로고를 유지할 수 있습니다.
