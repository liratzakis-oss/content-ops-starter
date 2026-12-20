import * as React from 'react';
import NextLink from 'next/link'; import { useRouter } from 'next/router'; import { localeFromPath, localizeHref } from '../../../utils/translations';

export default function Link({ children, href, ...other }) { const locale = localeFromPath(useRouter().asPath);
    // Pass Any internal link to Next.js Link, for anything else, use <a> tag
    const internal = /^\/(?!\/)/.test(href);
    if (internal) {
        return (
            <NextLink href={localizeHref(href, locale)} {...other}>
                {children}
            </NextLink>
        );
    }

    return (
        <a href={href} {...other}>
            {children}
        </a>
    );
}
