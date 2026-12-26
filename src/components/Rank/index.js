import { ArrowDown, ArrowUp } from 'lucide-react';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { getMovement } from '@/lib/keywords';

// Styles
import Styles from './styles.module.scss';

// The latest place and how far it moved in the last days
const Rank = ({ points, days, depth }) => {
    const { t } = useLang();
    const now = getMovement(points, days);

    if (!now) return '–';

    if (!now.rank) {
        return (
            <span
                className={Styles.none}
                title={t.keywords.beyond(depth)}
            >{`${depth}+`}</span>
        );
    }

    return (
        <span className={Styles.rank}>
            <b>{now.rank}</b>
            {!!now.moved && (
                <small
                    data-up={now.moved > 0 || undefined}
                    aria-label={t.keywords.moved(now.moved)}
                >
                    {now.moved > 0 ? (
                        <ArrowUp size={13} aria-hidden="true" />
                    ) : (
                        <ArrowDown size={13} aria-hidden="true" />
                    )}
                    {Math.abs(now.moved)}
                </small>
            )}
        </span>
    );
};

export default Rank;
