// Lucide has no brand icons, so the store logos come from react-icons.
import { SiAppstore, SiGoogleplay } from 'react-icons/si';

// Utils
import { STORE_NAMES } from '@/utils/shortcuts';

const ICONS = { ios: SiAppstore, android: SiGoogleplay };

const StoreIcon = ({ store, size = 16 }) => {
    const Component = ICONS[store];

    return (
        <Component
            size={size}
            color={`var(--${store})`}
            role="img"
            aria-label={STORE_NAMES[store]}
            style={{ flex: 'none' }}
        />
    );
};

export default StoreIcon;
