const n = (count, one, many) => (count === 1 ? one : many);

const en = {
    language: 'Language',
    theme: 'Theme',
    themes: { system: 'System', light: 'Light', dark: 'Dark' },
    update: {
        available: (latest) => `Version ${latest} is out`,
        news: "See what's new",
        how: 'How to update',
    },
    fullscreen: { enter: 'Full screen', exit: 'Leave full screen' },
    loading: 'Loading your apps…',
    justNow: 'just now',
    refresh: 'Refresh',
    refreshing: 'Refreshing…',
    cancel: 'Cancel',
    close: 'Close',
    retry: 'Try again',
    both: {
        stores: 'Both stores',
        stars: 'All stars',
        versions: 'All versions',
    },
    store: 'Store',
    stars: 'Stars',
    starCount: (count) => n(count, '1 star', `${count} stars`),
    outOfFive: (score) => `${score} out of 5 stars`,
    reviewCount: (count, text) => `${text} ${n(count, 'review', 'reviews')}`,

    layout: {
        edit: 'Customize',
        done: 'Done',
        reset: 'Default layout',
        hint: 'Drag a box, or pick its place from the menu. Saved in this browser.',
        position: (title) => `Place of ${title}`,
    },

    settings: {
        title: 'Settings',
        open: (title) => `Settings of ${title}`,
        reset: 'Back to default',
        names: {
            chart: 'Graph',
            period: 'Period',
            store: 'Store',
            show: 'Show',
            days: 'Period',
            limit: 'How many',
            detail: 'Details',
            few: 'Versions with few reviews',
            sort: 'Sort by',
            order: 'Order',
            target: 'Goal',
        },
        choices: {
            chart: { beats: 'Pulse', columns: 'Columns' },
            period: {
                30: 'Last 30 days',
                90: 'Last 90 days',
                365: 'Last year',
                all: 'Everything',
            },
            store: {
                all: 'Both stores',
                ios: 'App Store',
                android: 'Google Play',
            },
            show: {
                bad: '1-2 stars, unanswered',
                critical: '1-3 stars, unanswered',
                good: 'Best, 4-5 stars',
            },
            days: (count) => n(count, 'Last day', `Last ${count} days`),
            limit: (count) => String(count),
            target: (score) => score.toFixed(1),
            detail: { short: 'Short', full: 'Full' },
            few: { show: 'Show', hide: 'Hide' },
            sort: {
                average: 'Average rating',
                ratings: 'Number of ratings',
                updated: 'Last update',
            },
            order: {
                newest: 'Newest first',
                oldest: 'Oldest first',
                lowest: 'Lowest stars first',
                highest: 'Highest stars first',
            },
        },
    },

    add: {
        country: 'Country',
        countryHint:
            "The link doesn't name one. Ratings, reviews and rankings come from this country's store.",
        button: 'Add app',
        first: 'Add your first app',
        title: 'Add an app',
        ios: 'App Store link',
        android: 'Google Play link',
        competitor: "This is a competitor's app",
        competitorHint: 'Only compared with yours, not counted in your totals',
        hint: 'One link is enough. Add the other store later by adding both links again.',
        busy: 'Reading the stores…',
    },

    home: {
        overview: 'Overview',
        emptyTitle: "Keep a finger on your apps' pulse",
        emptyText:
            'Paste an App Store or Google Play link. Storebeat follows its rating, reviews and releases from then on.',
        average: 'Average rating',
        ratings: 'Ratings',
        installs: 'Android installs',
        recent: 'Reviews, last 30 days',
        differs: 'The stores are on different versions',
    },

    attention: {
        handled: (author) => `Marked the review by ${author} as handled.`,
        undo: 'Undo',
        open: 'Details',
        title: 'Needs attention',
        goodTitle: 'Best reviews',
        hints: {
            bad: (days) => `1 and 2 star reviews from the last ${days} days.`,
            critical: (days) =>
                `1 to 3 star reviews from the last ${days} days.`,
            good: (days) => `4 and 5 star reviews from the last ${days} days.`,
        },
        none: 'None. Nothing to answer right now.',
        noReply: 'No reply yet',
        more: (count) => `The other ${count} are under Reviews.`,
    },

    changes: {
        name: 'Recent changes',
        title: (days) => n(days, 'Last day', `Last ${days} days`),
        hint: 'What moved on each store.',
        released: (version, date) => `Version ${version} went live on ${date}`,
        newReviews: (count) =>
            count
                ? `${count} new ${n(count, 'review', 'reviews')}`
                : 'No new reviews',
        average: (score) => `${score} stars on average`,
        before: (days, count, score) =>
            `${n(days, 'The day', `The ${days} days`)} before: ${count} ${n(count, 'review', 'reviews')}, ${score} on average`,
        ratings: (signed) => `${signed} ratings`,
        score: (from, to) => `Rating went from ${from} to ${to}`,
        since: (date) => `Ratings counted since ${date}`,
    },

    competitors: {
        title: 'Next to your competitors',
        hint: 'Competitors stay out of every other number on this page.',
        app: 'App',
        average: 'Average',
        unhappy: '1-2 stars',
        updated: 'Last update',
        yours: 'Yours',
    },

    pulse: {
        title: 'Review pulse',
        empty: 'No written reviews yet.',
        label: (count, date) =>
            `${count} reviews since ${date}; each one is listed under Reviews`,
        older: 'Older',
        newer: 'Newer',
        today: 'Today',
    },

    categories: {
        bug: 'Bug',
        speed: 'Speed',
        request: 'Feature request',
        price: 'Price and payment',
        support: 'Support',
        praise: 'Praise',
        other: 'Other',
    },

    share: { title: 'Share review', download: 'Download picture' },

    reviews: {
        handled: 'Handled',
        answer: 'Reply',
        replyIn: (name) => `Reply in ${name}`,
        download: 'Download as CSV',
        columns: [
            'Date',
            'Store',
            'App',
            'Version',
            'Stars',
            'Title',
            'Review',
            'Author',
            'Reply',
            'Category',
            'Note',
        ],
        search: 'Search reviews',
        tabAll: 'All',
        tabNone: 'No category',
        tabNote: 'With note',
        category: 'Category',
        pick: 'Add category',
        none: 'No category',
        guessed: 'Automatic',
        guessedHint:
            'Picked from the words in the review. Choose another one if it is wrong.',
        all: 'Read all',
        less: 'Show less',
        note: 'Your note',
        addNote: 'Add note',
        editNote: 'Edit note',
        notePlaceholder: 'Not shown in the store. Leave empty to delete.',
        save: 'Save',
        title: 'Reviews',
        empty: 'No written reviews yet.',
        noMatch: 'No reviews match these filters.',
        reply: 'Your reply',
        more: 'Show more',
    },

    versions: {
        title: 'Reviews by version',
        hint: (enough) =>
            `Average of written reviews on both stores, so it differs from the store rating. Faded rows have fewer than ${enough} reviews. Click a row to read them.`,
        empty: 'No reviews with a version yet.',
    },

    panel: {
        country: "Ratings and reviews are from this country's store",
        open: 'Open',
        ratings: (count, text) =>
            count
                ? `${text} ${n(count, 'rating', 'ratings')}`
                : 'No ratings yet',
        noRatings: 'No ratings',
        byStars: 'Ratings by stars',
        gave: (percent, star) =>
            `${percent} gave ${n(star, '1 star', `${star} stars`)}`,
        version: 'Version',
        updated: 'Updated',
        released: 'First release',
        installs: 'Installs',
        size: 'Size',
        requires: 'Requires',
        age: 'Age rating',
        category: 'Category',
        varies: 'Varies by device',
        notes: (version) => `What's new in ${version}`,
        noNotes: 'No release notes.',
        failed: (reason, ago) =>
            `Last check failed: ${reason} Showing data from ${ago}.`,
    },

    app: {
        back: 'All apps',
        missing: "This app isn't tracked.",
        backButton: 'Back to all apps',
        remove: 'Remove',
        removeTitle: 'Stop tracking this app?',
        removeText: (name) =>
            `The saved reviews and history of ${name} are deleted. This can't be undone.`,
        removeAction: 'Remove app',
    },

    keywords: {
        title: 'Search ranking',
        hint: "Your place when people search for these words in the store of your link's country. Checked once a day.",
        keyword: 'Keyword',
        placeholder: 'Add a keyword',
        add: 'Add',
        busy: 'Searching…',
        trend: 'Trend',
        rivals: 'Competitors',
        freeChart: (category) => `${category}, free apps`,
        paidChart: (category) => `${category}, paid apps`,
        beyond: (depth) =>
            `Not in the first ${depth}, further down can't be seen`,
        moved: (places) => (places > 0 ? `up ${places}` : `down ${-places}`),
        removeTitle: (term) => `Stop tracking “${term}”?`,
        removeText:
            "The saved places of this keyword are deleted. This can't be undone.",
        removeLabel: (term) => `Remove ${term}`,
    },

    chart: {
        title: (category) => `Top apps in ${category}`,
        inCategory: 'in its category',
        open: 'See the list',
        busy: 'Reading the store…',
        rival: 'Competitor',
    },

    topics: {
        title: 'What bad reviews mention',
        hint: (days, count) =>
            `The words most 1 and 2 star reviews of the last ${days} days share, out of ${count}. Click one to read them.`,
        empty: 'No word comes up twice.',
    },

    complaints: {
        title: 'What people complain about',
        hint: (days, count) =>
            `${count} reviews with 1 or 2 stars in the last ${days} days, sorted by their words. Click a row to read them, and correct the category if it is wrong.`,
        compared: (days) => `The arrow compares with the ${days} days before.`,
        notCompared: (days) =>
            `The saved reviews don't go back far enough to compare with the ${days} days before.`,
        more: (count, before) =>
            `${count} more than the period before (${before})`,
        fewer: (count, before) =>
            `${count} fewer than the period before (${before})`,
        empty: 'No 1 or 2 star reviews in this period.',
    },

    release: {
        title: 'Version report card',
        hint: 'The newest version next to the one before. The average is of written reviews, not the store rating.',
        empty: 'No version known yet.',
        newest: 'Newest',
        before: 'Before',
        average: 'Average',
        reviews: 'Reviews',
        complaints: 'Top complaints',
        place: (store) => `Category place, ${store}`,
        noComplaints: 'None',
        noPlace: 'No data',
        few: (version, count) =>
            count
                ? `Only ${count} ${n(count, 'review', 'reviews')} for ${version} so far, too few to judge it.`
                : `No reviews for ${version} yet, too early to judge it.`,
    },

    goal: {
        title: 'Rating goal',
        hint: (target) =>
            `How many 5 star ratings in a row it takes to reach ${target}. Pick another goal in the top right corner.`,
        now: (score) => `now ${score}`,
        needed: (count, text) =>
            `${text} ${n(count, 'rating', 'ratings')} of 5 stars`,
        reached: 'Reached',
        estimate: 'Estimate',
        estimateHint:
            'Google Play gives newer ratings more weight, so it can take fewer there.',
        empty: 'The stores show no ratings by stars yet.',
    },

    countries: {
        title: 'Rating by country',
        hint: "The App Store counts each country on its own. Google Play isn't included.",
    },

    history: {
        title: 'History',
        hint: 'A line is added whenever a version, a rating or the store page changes.',
        renamed: (from) => `Name changed, was “${from}”`,
        listing: {
            name: 'Name changed',
            description: 'Description changed',
            screenshots: 'New screenshots',
        },
        date: 'Date',
        version: 'Version',
        rating: 'Rating',
        ratings: 'Ratings',
        change: 'Change',
        started: 'Started tracking',
        newVersion: (from) => `New version, was ${from}`,
        scoreWas: (from) => `Rating was ${from}`,
        ratingsMoved: (signed) => `${signed} ratings`,
    },

    // keys are the codes the server sends
    errors: {
        unknown: 'Something went wrong, try again.',
        no_link: 'Add at least one store link.',
        no_country: 'Pick the country of the store.',
        invalid_ios: "That's not a valid App Store link.",
        invalid_android: "That's not a valid Google Play link.",
        not_found_ios: "Not found on the App Store in this link's country.",
        not_found_android: "Not found on Google Play in this link's country.",
        failed_ios: "Couldn't read the App Store.",
        failed_android: "Couldn't read Google Play.",
        already_tracked: 'This app is already tracked.',
        tracked_twice: 'These links are already tracked as two separate apps.',
        other_link: 'This app already has a different link for that store.',
        invalid_keyword: 'Type a keyword of up to 60 characters.',
        keyword_exists: 'This keyword is already tracked.',
        too_many_keywords: '20 keywords per app is the limit.',
        search_failed: "The stores didn't answer the search, try again.",
        keyword_not_found: "This keyword isn't tracked anymore.",
        invalid_mark: "That category or note can't be saved.",
        review_not_found: "This review isn't saved here anymore.",
        app_not_found: "This app isn't tracked anymore.",
    },
};

export default en;
