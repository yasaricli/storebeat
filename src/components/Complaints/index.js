import { useId } from 'react';

// Components
import Scroll from '@/components/Scroll';

// Partials
import Complaint from './partials/Complaint';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { compareComplaints } from '@/utils/shortcuts';

// Styles
import Styles from '@/styles/bars.module.scss';

// 1 and 2 star reviews per category, next to the period before. tabs: picks the
// version; settings: { days, store, version }
const Complaints = ({
    reviews,
    showApp,
    tabs,
    settings: { days, store, version },
}) => {
    const { t } = useLang();
    // one open at a time
    const group = useId();
    const shown = reviews.filter(
        (review) =>
            (store === 'all' || review.store === store) &&
            (version === 'all' || review.version === version)
    );
    const complaints = compareComplaints(shown, days);
    const total = complaints.reduce(
        (sum, complaint) => sum + complaint.reviews.length,
        0
    );

    return (
        <section className="card">
            <h2>{t.complaints.title}</h2>
            <p className={Styles.hint}>
                {t.complaints.hint(days, total)}{' '}
                {!!total &&
                    (Number.isInteger(complaints[0].before)
                        ? t.complaints.compared(days)
                        : t.complaints.notCompared(days))}
            </p>
            {tabs}
            {!total && <p>{t.complaints.empty}</p>}
            <Scroll className="cardList">
                <ul className={Styles.list} data-moved>
                    {complaints.map((complaint) => (
                        <Complaint
                            key={complaint.category}
                            complaint={complaint}
                            total={total}
                            group={group}
                            showApp={showApp}
                        />
                    ))}
                </ul>
            </Scroll>
        </section>
    );
};

export default Complaints;
