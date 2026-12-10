'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import Header from '@/components/Header';

// 使用 next/dynamic 並關閉 ssr，確保 Leaflet 只在瀏覽器端載入
const MapBackground = dynamic(() => import('@/components/MapBackground'), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-earth-ocean">

      {/* 頂部導覽列 */}
      <Header className="absolute top-0 w-full z-20 flex justify-between items-center px-6 md:px-12 py-6 text-earth-text pointer-events-auto bg-earth-ocean shadow-sm" />

      {/* 互動地圖背景 */}
      <MapBackground />

      {/* 前景內容 */}
      <div className="home-branding pointer-events-none absolute inset-x-4 top-24 z-10 sm:inset-x-auto sm:left-8 md:left-12 md:top-28">
        <div className="inline-block max-w-full sm:max-w-sm rounded-2xl bg-earth-ocean/90 px-5 py-4 text-center shadow-md sm:px-7 sm:py-5 slide-up-fade-in">
          <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-wider text-earth-text mb-2 drop-shadow-sm">
            Lucia
            <span className="block text-xl md:text-2xl font-sans font-light mt-2 tracking-[0.3em] text-earth-accent drop-shadow-sm">
              ON THE GO
            </span>
          </h1>
          <p className="mt-3 font-sans text-sm tracking-widest text-earth-text/90 uppercase drop-shadow-sm font-medium">
            探索世界 ‧ 紀錄足跡
          </p>
          <p className="mt-2 text-sm text-earth-text">點地圖上的圖釘，就能讀到那一站的遊記。</p>
          <Link href="/posts" className="pointer-events-auto mt-3 inline-flex min-h-11 items-center rounded-full bg-earth-text px-5 text-sm font-medium text-earth-ocean hover:bg-earth-text/90">
            看所有旅誌
          </Link>
        </div>
      </div>

    </main>
  );
}
