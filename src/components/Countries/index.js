// Components
import Scroll from '@/components/Scroll';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from './styles.module.scss';

// The App Store rating per country, most ratings first. settings: { limit }
const Countries = ({ countries, settings: { limit } }) => {
    const { t, lang, formatNumber, formatScore } = useLang();
    const names = new Intl.DisplayNames([lang], { type: 'region' });

    return (
        <section className="card">
            <h2>{t.countries.title}</h2>
            <p className={Styles.hint}>{t.countries.hint}</p>
            <Scroll className="cardList">
                <ul className={Styles.list}>
                    {countries
                        .toSorted((a, b) => b.ratings - a.ratings)
                        .slice(0, limit)
                        .map((item) => (
                            <li key={item.country}>
                                <span>
                                    {names.of(item.country.toUpperCase())}
                                </span>
                                <span className={Styles.track}>
                                    <i
                                        style={{
                                            width: `${(item.score / 5) * 100}%`,
                                        }}
                                    />
                                </span>
                                <b>{formatScore(item.score)}</b>
                                <small>{formatNumber(item.ratings)}</small>
                            </li>
                        ))}
                </ul>
            </Scroll>
        </section>
    );
};

export default Countries;
