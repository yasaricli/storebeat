'use client';

// Components
import AddAppDialog from '@/components/AddAppDialog';
import Board from '@/components/Board';
import Complaints from '@/components/Complaints';
import Goal from '@/components/Goal';
import Keywords from '@/components/Keywords';
import Release from '@/components/Release';
import Reviews from '@/components/Reviews';
import Topics from '@/components/Topics';
import Versions from '@/components/Versions';

// Partials
import AppCard from './partials/AppCard';
import Attention from './partials/Attention';
import Changes from './partials/Changes';
import Competitors from './partials/Competitors';
import Overview from './partials/Overview';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { getIdentity, getReviews, getStores } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

const Home = () => {
    const { t } = useLang();
    const all = useAppsStore((state) => state.apps);
    const apps = all.filter((app) => !app.competitor);

    if (!all.length) {
        return (
            <main className={Styles.empty}>
                <h1>{t.home.emptyTitle}</h1>
                <p>{t.home.emptyText}</p>
                <AddAppDialog label={t.add.first} />
            </main>
        );
    }

    const stores = apps.flatMap(getStores);
    const reviews = getReviews(apps);

    const competitors = {
        id: 'competitors',
        kind: 'competitors',
        title: t.competitors.title,
        isWide: true,
        content: (settings) => <Competitors apps={all} settings={settings} />,
    };

    // only competitors so far
    if (!apps.length) {
        return (
            <main>
                <Board page="home" boxes={[competitors]} />
            </main>
        );
    }

    const getName = (app) => apps.length > 1 && getIdentity(app).name;

    return (
        <main>
            <Board
                page="home"
                boxes={[
                    {
                        id: 'attention',
                        kind: 'attention',
                        title: t.attention.title,
                        reviews,
                        content: (settings, tabs) => (
                            <Attention
                                reviews={reviews}
                                showApp={apps.length > 1}
                                tabs={tabs}
                                settings={settings}
                            />
                        ),
                    },
                    {
                        id: 'changes',
                        kind: 'changes',
                        title: t.changes.name,
                        content: (settings) => (
                            <Changes apps={apps} settings={settings} />
                        ),
                    },
                    {
                        id: 'overview',
                        kind: 'pulse',
                        title: t.home.overview,
                        reviews,
                        isWide: true,
                        content: (settings, tabs) => (
                            <Overview
                                stores={stores}
                                reviews={reviews}
                                tabs={tabs}
                                settings={settings}
                            />
                        ),
                    },
                    ...apps.map((app) => ({
                        id: `app:${app.id}`,
                        kind: 'app',
                        title: getIdentity(app).name,
                        content: (settings) => (
                            <AppCard app={app} settings={settings} />
                        ),
                    })),
                    ...apps.map((app) => ({
                        id: `versions:${app.id}`,
                        kind: 'versions',
                        title: [t.versions.title, getName(app)]
                            .filter(Boolean)
                            .join(', '),
                        content: (settings) => (
                            <Versions
                                app={app}
                                name={getName(app)}
                                settings={settings}
                            />
                        ),
                    })),
                    {
                        id: 'complaints',
                        kind: 'complaints',
                        title: t.complaints.title,
                        reviews,
                        content: (settings, tabs) => (
                            <Complaints
                                reviews={reviews}
                                showApp={apps.length > 1}
                                tabs={tabs}
                                settings={settings}
                            />
                        ),
                    },
                    ...apps.map((app) => ({
                        id: `release:${app.id}`,
                        kind: 'release',
                        title: [t.release.title, getName(app)]
                            .filter(Boolean)
                            .join(', '),
                        content: (settings) => (
                            <Release
                                app={app}
                                name={getName(app)}
                                settings={settings}
                            />
                        ),
                    })),
                    ...apps.map((app) => ({
                        id: `goal:${app.id}`,
                        kind: 'goal',
                        title: [t.goal.title, getName(app)]
                            .filter(Boolean)
                            .join(', '),
                        content: (settings) => (
                            <Goal
                                stores={getStores(app)}
                                name={getName(app)}
                                settings={settings}
                            />
                        ),
                    })),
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
                    ...apps
                        .filter((app) => app.keywords?.length)
                        .map((app) => ({
                            id: `keywords:${app.id}`,
                            kind: 'keywords',
                            title: [t.keywords.title, getName(app)]
                                .filter(Boolean)
                                .join(', '),
                            isWide: true,
                            content: (settings) => (
                                <Keywords
                                    app={app}
                                    name={getName(app)}
                                    settings={settings}
                                />
                            ),
                        })),
                    ...(all.length > apps.length ? [competitors] : []),
                    {
                        id: 'reviews',
                        kind: 'reviews',
                        title: t.reviews.title,
                        isFull: true,
                        content: (settings) => (
                            <Reviews
                                reviews={reviews}
                                showApp={apps.length > 1}
                                settings={settings}
                            />
                        ),
                    },
                ]}
            />
        </main>
    );
};

export default Home;
