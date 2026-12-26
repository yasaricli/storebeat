// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { CHART_DEPTH } from '@/lib/keywords';
import { ENOUGH, getReleases, STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

const TOP = 3;

// The newest version next to the one before. name: the app's, for pages that
// show several; settings: { store }
const Release = ({ app, name, settings: { store } }) => {
    const { t, formatScore } = useLang();
    const releases = getReleases(app, store);
    const [newest] = releases;

    const renderPlace = (point) => {
        if (!point) return <small>{t.release.noPlace}</small>;

        return (
            point.rank ?? (
                <span
                    title={t.keywords.beyond(CHART_DEPTH)}
                >{`${CHART_DEPTH}+`}</span>
            )
        );
    };

    const renderComplaints = ({ complaints, count }) => {
        // without reviews there is nothing to say, that's not the same as no
        // complaints
        if (!count) return '–';

        if (!complaints.length) return t.release.noComplaints;

        return (
            <ul>
                {complaints.slice(0, TOP).map(({ category, reviews }) => (
                    <li key={category}>
                        {category ? t.categories[category] : t.reviews.none}{' '}
                        <small>{reviews.length}</small>
                    </li>
                ))}
            </ul>
        );
    };

    const rows = newest && [
        {
            label: t.release.average,
            cell: (release) => <b>{formatScore(release.average)}</b>,
        },
        { label: t.release.reviews, cell: (release) => release.count },
        {
            label: t.release.complaints,
            cell: renderComplaints,
        },
        ...Object.keys(newest.places).map((key) => ({
            label: t.release.place(STORE_NAMES[key]),
            cell: (release) => renderPlace(release.places[key]),
        })),
    ];

    return (
        <section className="card">
            <h2>
                {t.release.title}
                {name && `, ${name}`}
            </h2>
            <p className={Styles.hint}>{t.release.hint}</p>
            {!newest && <p>{t.release.empty}</p>}
            {newest?.count < ENOUGH && (
                <p className={Styles.few}>
                    {t.release.few(newest.version, newest.count)}
                </p>
            )}
            {newest && (
                <table className={Styles.table}>
                    <thead>
                        <tr>
                            <td />
                            {releases.map((release, index) => (
                                <th key={release.version} scope="col">
                                    <small>
                                        {index
                                            ? t.release.before
                                            : t.release.newest}
                                    </small>
                                    {release.version}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(({ label, cell }) => (
                            <tr key={label}>
                                <th scope="row">{label}</th>
                                {releases.map((release) => (
                                    <td key={release.version}>
                                        {cell(release)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
};

export default Release;
