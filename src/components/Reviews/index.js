'use client';

import { useState } from 'react';
import { Download, Search, StickyNote, Tag } from 'lucide-react';

// Components
import ReviewCard, { CATEGORY_ICONS } from '@/components/ReviewCard';
import Select from '@/components/Select';
import Stars from '@/components/Stars';
import StoreIcon from '@/components/StoreIcon';
import Tabs from '@/components/Tabs';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { CATEGORIES } from '@/lib/marks';
import { toCsv } from '@/utils/csv';
import { fold, getVersions, STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// they come in newest first, and equal scores keep that order
const ORDERS = {
    newest: (list) => list,
    oldest: (list) => list.toReversed(),
    lowest: (list) => list.toSorted((a, b) => a.score - b.score),
    highest: (list) => list.toSorted((a, b) => b.score - a.score),
};

// showApp: names the app on each review, for lists that mix several; settings:
// { order, limit }
const Reviews = ({ reviews, showApp, settings }) => {
    const { t } = useLang();
    const [query, setQuery] = useState('');
    const [store, setStore] = useState('');
    const [score, setScore] = useState('');
    const [pickedVersion, setPickedVersion] = useState('');
    const [tab, setTab] = useState('all');
    const [pages, setPages] = useState(1);
    const limit = pages * settings.limit;
    const versions = getVersions(reviews);
    // a refresh can push the last review of an old version out
    const version = versions.includes(pickedVersion) ? pickedVersion : '';

    const storeOptions = [
        { value: '', label: t.both.stores },
        ...Object.entries(STORE_NAMES).map(([value, label]) => ({
            value,
            label,
            icon: <StoreIcon store={value} />,
        })),
    ];
    const scoreOptions = [
        { value: '', label: t.both.stars },
        ...[5, 4, 3, 2, 1].map((star) => ({
            value: String(star),
            label: t.starCount(star),
            icon: <Stars score={star} size={14} />,
        })),
    ];
    const versionOptions = [
        { value: '', label: t.both.versions },
        ...versions.map((value) => ({ value, label: value })),
    ];
    const tabs = [
        { key: 'all', label: t.reviews.tabAll, has: () => true },
        {
            key: 'none',
            label: t.reviews.tabNone,
            Icon: Tag,
            has: (review) => !review.category,
        },
        ...CATEGORIES.map((key) => ({
            key,
            label: t.categories[key],
            Icon: CATEGORY_ICONS[key],
            has: (review) => review.category === key,
        })),
        {
            key: 'note',
            label: t.reviews.tabNote,
            Icon: StickyNote,
            has: (review) => !!review.note,
        },
    ];

    const words = fold(query);
    // the counts on the tabs follow the other filters
    const matching = reviews.filter(
        (review) =>
            (!store || review.store === store) &&
            (!score || review.score === Number(score)) &&
            (!version || review.version === version) &&
            (!words ||
                fold(
                    [
                        review.title,
                        review.text,
                        review.author,
                        review.version,
                        review.note,
                    ].join(' ')
                ).includes(words))
    );
    const found = ORDERS[settings.order](
        matching.filter(tabs.find(({ key }) => key === tab).has)
    );

    // what the filters show, all pages
    const handleDownload = () => {
        const rows = found.map((review) => [
            review.date.slice(0, 10),
            STORE_NAMES[review.store],
            review.app,
            review.version,
            review.score,
            review.title,
            review.text,
            review.author,
            review.reply,
            review.category && t.categories[review.category],
            review.note,
        ]);
        const url = URL.createObjectURL(
            new Blob([toCsv([t.reviews.columns, ...rows])], {
                type: 'text/csv',
            })
        );

        Object.assign(document.createElement('a'), {
            href: url,
            download: `storebeat-reviews-${new Date().toISOString().slice(0, 10)}.csv`,
        }).click();

        URL.revokeObjectURL(url);
    };

    return (
        <section className="card">
            <header className={Styles.head}>
                <h2>{t.reviews.title}</h2>
                <label className={Styles.search}>
                    <Search size={16} aria-hidden="true" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.reviews.search}
                        aria-label={t.reviews.search}
                    />
                </label>
                <Select
                    label={t.store}
                    value={store}
                    options={storeOptions}
                    onChange={setStore}
                    isActive={!!store}
                />
                <Select
                    label={t.stars}
                    value={score}
                    options={scoreOptions}
                    onChange={setScore}
                    isActive={!!score}
                />
                {!!versions.length && (
                    <Select
                        label={t.panel.version}
                        value={version}
                        options={versionOptions}
                        onChange={setPickedVersion}
                        isActive={!!version}
                    />
                )}
                <button
                    type="button"
                    className={Styles.download}
                    onClick={handleDownload}
                    disabled={!found.length}
                    aria-label={t.reviews.download}
                    title={t.reviews.download}
                >
                    <Download size={17} aria-hidden="true" />
                </button>
            </header>

            <Tabs
                label={t.reviews.category}
                value={tab}
                options={tabs.map(({ key, label, Icon, has }) => ({
                    value: key,
                    label,
                    Icon,
                    count: matching.filter(has).length,
                }))}
                onChange={setTab}
                isWrapped
            />

            {!found.length && (
                <p className={Styles.empty}>
                    {reviews.length ? t.reviews.noMatch : t.reviews.empty}
                </p>
            )}

            <ul className={Styles.list}>
                {found.slice(0, limit).map((review) => (
                    <ReviewCard
                        key={review.store + review.id}
                        review={review}
                        showApp={showApp}
                    />
                ))}
            </ul>

            {found.length > limit && (
                <button
                    type="button"
                    className={`btn ${Styles.more}`}
                    onClick={() => setPages(pages + 1)}
                >
                    {t.reviews.more}
                </button>
            )}
        </section>
    );
};

export default Reviews;
