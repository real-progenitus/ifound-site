import { useTranslations } from 'next-intl';
import SiteNav from '../../components/SiteNav';
import PageFooter from '../../components/PageFooter';
import { use } from 'react';
import { setRequestLocale } from 'next-intl/server';

export default function Privacy({ params }: { params: Promise<{ locale: string }> }) {
  // Keeps the page prebuilt; see app/[locale]/layout.tsx.
  setRequestLocale(use(params).locale);
  const t = useTranslations('privacy');
  const nav = useTranslations('nav');

  return (
    <div className="min-h-screen font-sans">
      <div className="w-full h-full min-h-screen bg-[#38B6FF] overflow-hidden flex flex-col min-[400px]:block min-[400px]:relative transition-all duration-500 ease-in-out">
        {/* Navigation */}
        <SiteNav align="start" links={[
          { href: '/', label: nav('home') },
          { href: '/about', label: nav('aboutUs') },
          { href: '/partner', label: nav('becomePartner') }
        ]} />

        {/* Content */}
        <main className="flex items-start justify-center min-h-screen p-8 pt-32">
          <div className="max-w-4xl text-white w-full">
            <h1 className="font-black leading-tight text-white uppercase text-2xl min-[500px]:text-3xl min-[600px]:text-4xl md:text-5xl lg:text-6xl mb-2">{t('title')}</h1>
            <p className="text-sm mb-6">{t('lastUpdated')}: June 28, 2025</p>
            <div className="text-lg leading-relaxed space-y-6">
              <div>
                <p>{t('intro')}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('infoCollection')}</h2>
                <p>{t('infoCollectionText')}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('howWeUse')}</h2>
                <p>{t('howWeUseText')}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('dataSharing')}</h2>
                <p>{t('dataSharingText')}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('security')}</h2>
                <p>{t('securityText')}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('yourRights')}</h2>
                <p>{t('yourRightsText')}</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">{t('contact')}</h2>
                <p>{t('contactText')}</p>
              </div>
            </div>
          </div>
        </main>
      </div>

      <PageFooter />
    </div>
  );
}
