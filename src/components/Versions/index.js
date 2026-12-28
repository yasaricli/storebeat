import { useState } from 'react';

// Components
import ReviewsDialog from '@/components/ReviewsDialog';
import Scroll from '@/components/Scroll';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { ENOUGH, getVersionStats } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// name: the app's, for pages that show several; settings: { limit, few }
const Versions = ({ app, name, settings: { limit, few } }) => {
    const { t, formatScore } = useLang();
    // the version whose reviews are open
    const [openedVersion, setOpenedVersion] = useState('');
    const all = getVersionStats(app);
    const openedItem = all.find((item) => item.version === openedVersion);
    const versions = all
        .filter((item) => few === 'show' || item.count >= ENOUGH)
        .slice(0, limit);

    return (
        <section className="card">
            <h2>
                {t.versions.title}
                {name && `, ${name}`}
            </h2>
            <p className={Styles.hint}>{t.versions.hint(ENOUGH)}</p>
            {!versions.length && <p>{t.versions.empty}</p>}
            <Scroll className="cardList">
                <ul className={Styles.list}>
                    {versions.map((item) => (
                        <li
                            key={item.version}
                            data-few={item.count < ENOUGH || undefined}
                        >
                            <button
                                type="button"
                                onClick={() => setOpenedVersion(item.version)}
                            >
                                <span className={Styles.version}>
                                    {item.version}
                                </span>
                                <span className={Styles.track}>
                                    <i
                                        style={{
                                            width: `${(item.average / 5) * 100}%`,
                                        }}
                                    />
                                </span>
                                <b>{formatScore(item.average)}</b>
                                <small>
                                    {t.reviewCount(item.count, item.count)}
                                </small>
                            </button>
                        </li>
                    ))}
                </ul>
            </Scroll>
            {openedItem && (
                <ReviewsDialog
                    title={`${t.panel.version} ${openedItem.version}`}
                    reviews={openedItem.reviews}
                    onClose={() => setOpenedVersion('')}
                />
            )}
        </section>
    );
};

export default Versions;
