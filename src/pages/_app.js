import '../css/main.css';
import { useEffect, useRef, useState } from 'react';

const CONTAINER_ID = 'GTM-PQ5BXK6M';
const PREFERENCE_KEY = 'growexpert.analytics-consent.v1';
const DENIED = {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
};

function initializeConsent() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ...DENIED });
}

function updateConsent(allowed) {
    window.gtag('consent', 'update', {
        ...DENIED,
        analytics_storage: allowed ? 'granted' : 'denied'
    });
}

function loadTagManager() {
    if (document.getElementById('growexpert-google-tag-manager')) return;
    window.gtag('js', new Date());
    const script = document.createElement('script');
    script.id = 'growexpert-google-tag-manager';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + CONTAINER_ID;
    document.head.appendChild(script);
}

function clearAnalyticsCookies() {
    const host = window.location.hostname;
    const domains = [host, '.' + host];
    if (host === 'growexpert.gr' || host.endsWith('.growexpert.gr')) {
        domains.push('growexpert.gr', '.growexpert.gr');
    }
    for (const entry of document.cookie.split(';')) {
        const name = entry.trim().split('=')[0];
        if (!/^(_ga(?:_.*)?|_gid|_gat(?:_.*)?)$/.test(name)) continue;
        document.cookie = name + '=; Max-Age=0; Path=/';
        for (const domain of domains) {
            document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + domain;
        }
    }
}

function AnalyticsConsent({ locale }) {
    const [choice, setChoice] = useState(null);
    const [ready, setReady] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const initialized = useRef(false);
    const en = locale === 'en';

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;
        initializeConsent();
        let saved = null;
        try {
            const value = window.localStorage.getItem(PREFERENCE_KEY);
            if (value === 'granted' || value === 'denied') saved = value;
        } catch { /* Remain opted out if storage is unavailable. */ }
        if (saved === 'granted') {
            updateConsent(true);
            loadTagManager();
        }
        setChoice(saved);
        setReady(true);
    }, []);

    function saveChoice(allowed) {
        const next = allowed ? 'granted' : 'denied';
        const previouslyLoaded = Boolean(document.getElementById('growexpert-google-tag-manager'));
        try { window.localStorage.setItem(PREFERENCE_KEY, next); } catch { /* The preference applies to this page. */ }
        updateConsent(allowed);
        setChoice(next);
        setSettingsOpen(false);
        if (allowed) {
            loadTagManager();
        } else {
            clearAnalyticsCookies();
            // Unload already-executed analytics JavaScript by starting a clean page.
            if (previouslyLoaded) window.location.reload();
        }
    }

    if (!ready) return null;
    const show = choice === null || settingsOpen;
    const buttonStyle = { padding: '0.55rem 0.85rem', border: '1px solid #345b44', borderRadius: '5px', background: '#fff', color: '#234735', fontWeight: 600, cursor: 'pointer' };
    return (
        <aside aria-label={en ? 'Analytics cookie preferences' : 'Ρυθμίσεις αναλυτικών cookies'}
            style={{ position: 'fixed', bottom: '0.85rem', left: '0.85rem', right: show ? '0.85rem' : 'auto', zIndex: 1000, maxWidth: '36rem', color: '#203b2c', fontSize: '0.9rem' }}>
            {show ? (
                <div style={{ background: '#fff', border: '1px solid #d5ded7', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,.14)', padding: '1rem' }}>
                    <p style={{ fontWeight: 700, marginBottom: '0.45rem' }}>{en ? 'Analytics cookies' : 'Cookies αναλυτικών στοιχείων'}</p>
                    <p style={{ marginBottom: '0.8rem' }}>{en ? 'With your permission, we use Google tags to understand how visitors use the website. You can decline and use the website normally, or change your choice at any time.' : 'Με την άδειά σας χρησιμοποιούμε ετικέτες Google για να κατανοούμε τη χρήση του ιστοτόπου. Μπορείτε να αρνηθείτε και να χρησιμοποιήσετε κανονικά τον ιστότοπο ή να αλλάξετε την επιλογή σας οποτεδήποτε.'}
                    {' '}<a style={{ textDecoration: 'underline' }} href={en ? '/en/privacy/' : '/privacy/'}>{en ? 'Privacy policy' : 'Πολιτική απορρήτου'}</a></p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <button type="button" style={buttonStyle} onClick={() => saveChoice(false)}>{en ? 'Decline' : 'Απόρριψη'}</button>
                        <button type="button" style={buttonStyle} onClick={() => saveChoice(true)}>{en ? 'Accept analytics' : 'Αποδοχή αναλυτικών'}</button>
                    </div>
                </div>
            ) : (
                <button type="button" style={{ ...buttonStyle, fontWeight: 400, fontSize: '0.8rem' }} onClick={() => setSettingsOpen(true)}>{en ? 'Cookie preferences' : 'Ρυθμίσεις cookies'}</button>
            )}
        </aside>
    );
}

export default function MyApp({ Component, pageProps }) {
    return (
        <>
            <Component {...pageProps} />
            <AnalyticsConsent locale={pageProps.locale || 'el'} />
        </>
    );
}
