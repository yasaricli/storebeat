import Link from 'next/link';
import { ChevronRight, GitCompareArrows } from 'lucide-react';

// Components
import StorePanel from '@/components/StorePanel';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { getIdentity, getStores } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// An app with its stores. settings: { detail }
const AppCard = ({ app, settings }) => {
    const { t } = useLang();
    const stores = getStores(app);
    const { name, icon, developer } = getIdentity(app);
    const differs =
        stores.length === 2 && stores[0].version !== stores[1].version;

    return (
        <article className="card">
            <Link href={`/app/${app.id}`} className={Styles.appHead}>
                <img src={icon} alt="" width={56} height={56} />
                <span>
                    <h2>{name}</h2>
                    <small>{developer}</small>
                </span>
                <ChevronRight size={20} aria-hidden="true" />
            </Link>
            <div className={Styles.stores}>
                {stores.map((store) => (
                    <StorePanel
                        key={store.key}
                        appId={app.id}
                        store={store}
                        isFull={settings.detail === 'full'}
                    />
                ))}
            </div>
            {differs && (
                <p className={Styles.differs}>
                    <GitCompareArrows size={16} aria-hidden="true" />{' '}
                    {t.home.differs}
                </p>
            )}
        </article>
    );
};

export default AppCard;
