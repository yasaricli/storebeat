import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';

// Styles
import 'overlayscrollbars/overlayscrollbars.css';

const OPTIONS = {
    scrollbars: {
        theme: 'os-theme-storebeat',
        autoHide: 'leave',
        autoHideDelay: 400,
        clickScroll: true,
    },
};

// Scrolls what doesn't fit, with a thin bar that looks the same on every computer
const Scroll = ({ children, ...props }) => (
    <OverlayScrollbarsComponent options={OPTIONS} {...props}>
        {children}
    </OverlayScrollbarsComponent>
);

export default Scroll;
