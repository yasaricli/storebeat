// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from '../styles.module.scss';

// How many ratings each number of stars got
const Histogram = ({ histogram }) => {
    const { t, formatNumber, formatPercent } = useLang();
    const total =
        Object.values(histogram).reduce((sum, count) => sum + count, 0) || 1;

    return (
        <ul className={Styles.histogram} aria-label={t.panel.byStars}>
            {[5, 4, 3, 2, 1].map((star) => (
                <li
                    key={star}
                    title={t.panel.gave(
                        formatPercent(histogram[star] / total),
                        star
                    )}
                >
                    <span>{star} ★</span>
                    <span className={Styles.track}>
                        <i
                            style={{
                                width: `${(histogram[star] / total) * 100}%`,
                            }}
                        />
                    </span>
                    <span>{formatNumber(histogram[star])}</span>
                </li>
            ))}
        </ul>
    );
};

export default Histogram;
