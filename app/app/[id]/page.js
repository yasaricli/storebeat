'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';

// Components
import Board from '@/components/Board';
import Complaints from '@/components/Complaints';
import ConfirmDialog from '@/components/ConfirmDialog';
import Countries from '@/components/Countries';
import Goal from '@/components/Goal';
import Keywords from '@/components/Keywords';
import Pulse from '@/components/Pulse';
import Release from '@/components/Release';
import Reviews from '@/components/Reviews';
import StoreIcon from '@/components/StoreIcon';
import StorePanel from '@/components/StorePanel';
import Topics from '@/components/Topics';
import Versions from '@/components/Versions';

// Partials
import History from './partials/History';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import {
    getIdentity,
    getReviews,
    getStores,
    STORE_NAMES,
} from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

const AppPage = () => {
    const { t } = useLang();
    const { id } = useParams();
    const router = useRouter();
    const app = useAppsStore((state) =>
        state.apps.find((item) => item.id === id)
    );
    const remove = useAppsStore((state) => state.remove);

    if (!app) {
        return (
            <main className={Styles.missing}>
                <p>{t.app.missing}</p>
                <Link href="/" className="btn">
                    {t.app.backButton}
                </Link>
            </main>
        );
    }

    const stores = getStores(app);
    const { name, icon, developer } = getIdentity(app);
    const reviews = getReviews([app]);

    const handleRemove = async () => {
        if (await remove(id)) router.push('/');
    };

    return (
        <main>
            <Link href="/" className={Styles.back}>
                <ArrowLeft size={16} aria-hidden="true" /> {t.app.back}
            </Link>
            <header className={Styles.head}>
                <img src={icon} alt="" width={80} height={80} />
                <div>
                    <h1>{name}</h1>
                    <p>{developer}</p>
                </div>
                {stores.map((store) => (
                    <a
                        key={store.key}
                        href={store.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn"
                    >
                        <span aria-hidden="true">
                            <StoreIcon store={store.key} />
                        </span>
                        {STORE_NAMES[store.key]}
                    </a>
                ))}
                <ConfirmDialog
                    title={t.app.removeTitle}
                    text={t.app.removeText(name)}
                    action={t.app.removeAction}
                    onConfirm={handleRemove}
                >
                    <Trash2 size={16} aria-hidden="true" /> {t.app.remove}
                </ConfirmDialog>
            </header>

            <Board
                page="app"
                boxes={[
                    ...stores.map((store) => ({
                        id: store.key,
                        kind: 'store',
                        title: STORE_NAMES[store.key],
                        content: (settings) => (
                            <div className={`card ${Styles.store}`}>
                                <StorePanel
                                    appId={app.id}
                                    store={store}
                                    isFull={settings.detail === 'full'}
                                />
                            </div>
                        ),
                    })),
                    {
                        id: 'pulse',
                        kind: 'pulse',
                        title: t.pulse.title,
                        reviews,
                        isWide: true,
                        content: (settings, tabs) => (
                            <section className={`card ${Styles.pulse}`}>
                                <h2>{t.pulse.title}</h2>
                                {tabs}
                                <Pulse reviews={reviews} settings={settings} />
                            </section>
                        ),
                    },
                    {
                        id: 'keywords',
                        kind: 'keywords',
                        title: t.keywords.title,
                        isWide: true,
                        content: (settings) => (
                            <Keywords app={app} settings={settings} />
                        ),
                    },
                    {
                        id: 'complaints',
                        kind: 'complaints',
                        title: t.complaints.title,
                        reviews,
                        content: (settings, tabs) => (
                            <Complaints
                                reviews={reviews}
                                tabs={tabs}
                                settings={settings}
                            />
                        ),
                    },
                    {
                        id: 'release',
                        kind: 'release',
                        title: t.release.title,
                        content: (settings) => (
                            <Release app={app} settings={settings} />
                        ),
                    },
                    {
                        id: 'goal',
                        kind: 'goal',
                        title: t.goal.title,
                        content: (settings) => (
                            <Goal stores={stores} settings={settings} />
                        ),
                    },
                    {
                        id: 'topics',
                        kind: 'topics',
                        title: t.topics.title,
                        reviews,
                        content: (settings, tabs) => (
                            <Topics
                                reviews={reviews}
                                names={stores.map((store) => store.name)}
                                tabs={tabs}
                                settings={settings}
                            />
                        ),
                    },
                    ...(app.countries?.length
                        ? [
                              {
                                  id: 'countries',
                                  kind: 'countries',
                                  title: t.countries.title,
                                  content: (settings) => (
                                      <Countries
                                          countries={app.countries}
                                          settings={settings}
                                      />
                                  ),
                              },
                          ]
                        : []),
                    {
                        id: 'versions',
                        kind: 'versions',
                        title: t.versions.title,
                        content: (settings) => (
                            <Versions app={app} settings={settings} />
                        ),
                    },
                    {
                        id: 'history',
                        kind: 'history',
                        title: t.history.title,
                        isWide: true,
                        content: (settings) => (
                            <History stores={stores} settings={settings} />
                        ),
                    },
                    {
                        id: 'reviews',
                        kind: 'reviews',
                        title: t.reviews.title,
                        isFull: true,
                        content: (settings) => (
                            <Reviews reviews={reviews} settings={settings} />
                        ),
                    },
                ]}
            />
        </main>
    );
};

export default AppPage;
