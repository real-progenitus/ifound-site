import SiteNav from '../../components/SiteNav';
import {useTranslations} from 'next-intl';
import {Link} from '@/routing';
import PageFooter from '../../components/PageFooter';
import { use } from 'react';
import { setRequestLocale } from 'next-intl/server';

export default function About({ params }: { params: Promise<{ locale: string }> }) {
  // Keeps the page prebuilt; see app/[locale]/layout.tsx.
  setRequestLocale(use(params).locale);
  const t = useTranslations('about');
  const nav = useTranslations('nav');

  return (
    <div className="min-h-screen font-sans">
      <div className="w-full h-full min-h-screen bg-[#38B6FF] overflow-hidden flex flex-col min-[400px]:block min-[400px]:relative transition-all duration-500 ease-in-out">
        {/* Navigation */}
        <SiteNav links={[
          { href: '/', label: nav('home') },
          { href: '/privacy', label: nav('privacyPolicy') },
          { href: '/partner', label: nav('becomePartner') }
        ]} />

        {/* Content */}
        <main className="flex items-start justify-center min-h-screen p-8 pt-32">
          <div className="max-w-4xl text-white w-full">
            <h1 className="font-black leading-tight text-white uppercase text-2xl min-[500px]:text-3xl min-[600px]:text-4xl md:text-5xl lg:text-6xl mb-12">{t('title')}</h1>
            <div className="text-lg leading-relaxed space-y-6 text-justify">
              <p>
                {t('intro')}
              </p>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold mt-8">{t('gettingStartedTitle')}</h2>
                <ol className="list-decimal list-inside space-y-3 ms-2">
                  <li>{t('gettingStarted1')}</li>
                  <li>{t('gettingStarted2')}</li>
                  <li>{t('gettingStarted3')}</li>
                  <li>{t('gettingStarted4')}</li>
                </ol>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold mt-8">{t('reportingLostTitle')}</h2>
                <ol className="list-decimal list-inside space-y-3 ms-2">
                  <li>{t('reportingLost1')}</li>
                  <li>{t('reportingLost2')}</li>
                  <li>{t('reportingLost3')}</li>
                  <li>{t('reportingLost4')}</li>
                </ol>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold mt-8">{t('findingLostTitle')}</h2>
                <ol className="list-decimal list-inside space-y-3 ms-2">
                  <li>{t('findingLost1')}</li>
                  <li>{t('findingLost2')}</li>
                  <li>{t('findingLost3')}</li>
                </ol>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold mt-8">{t('tipsTitle')}</h2>
                <ol className="list-decimal list-inside space-y-3 ms-2">
                  <li>{t('tips1')}</li>
                  <li>{t('tips2')}</li>
                  <li>{t('tips3')}</li>
                  <li>{t('tips4')}</li>
                </ol>
              </div>

              <p className="mt-8">
                {t('conclusion')}
              </p>
            </div>
          </div>
        </main>
      </div>

      <PageFooter />
    </div>
  );
}
