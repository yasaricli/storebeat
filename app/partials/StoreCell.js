// Components
import Rank from '@/components/Rank';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { CHART_DEPTH } from '@/lib/keywords';

// Styles
import Styles from '../styles.module.scss';

// An app's rating and place in one store
const StoreCell = ({ store }) => {
    const { t, formatNumber, formatScore } = useLang();

    return (
        <td>
            {store ? (
                <>
                    <b>{formatScore(store.score)}</b>{' '}
                    <small>{formatNumber(store.ratings)}</small>
                    {store.chart && (
                        <div
                            className={Styles.place}
                            title={t.chart.title(store.category)}
                        >
                            <Rank
                                points={store.chart}
                                days={7}
                                depth={CHART_DEPTH}
                            />{' '}
                            <small>{t.chart.inCategory}</small>
                        </div>
                    )}
                </>
            ) : (
                '–'
            )}
        </td>
    );
};

export default StoreCell;
