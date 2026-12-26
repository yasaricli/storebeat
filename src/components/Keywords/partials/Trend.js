// Styles
import Styles from '../styles.module.scss';

// Both stores over time, first place at the top. Days it wasn't found on are left out
const Trend = ({ ranks }) => {
    const lines = Object.entries(ranks).map(([store, points]) => [
        store,
        points.filter((point) => point.rank),
    ]);
    const all = lines.flatMap(([, points]) => points);
    const times = all.map((point) => Date.parse(point.date));
    const [start, end] = [Math.min(...times), Math.max(...times)];

    if (all.length < 2 || start === end) return null;

    const lowest = Math.max(...all.map((point) => point.rank), 5);

    return (
        <svg
            className={Styles.trend}
            viewBox="0 0 120 28"
            width={120}
            height={28}
            aria-hidden="true"
        >
            {lines.map(([store, points]) => (
                <polyline
                    key={store}
                    data-store={store}
                    points={points
                        .map(
                            (point) =>
                                `${2 + ((Date.parse(point.date) - start) / (end - start)) * 116},${2 + ((point.rank - 1) / (lowest - 1)) * 24}`
                        )
                        .join(' ')}
                />
            ))}
        </svg>
    );
};

export default Trend;
