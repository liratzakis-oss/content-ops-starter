import React from 'react';
import Head from 'next/head';
import { allContent } from '../utils/local-content';
import { getComponent } from '../components/components-registry';
import { resolveStaticProps } from '../utils/static-props-resolvers';
import { resolveStaticPaths } from '../utils/static-paths-resolvers';
import { seoGenerateTitle, seoGenerateMetaTags, seoGenerateMetaDescription } from '../utils/seo-utils';

function localizedUrl(path, locale) {
    const suffix = path.endsWith('/') ? path : path + '/';
    return `https://growexpert.gr${locale === 'en' ? '/en' : ''}${suffix}`;
}

function Page(props) {
    const { page, site, locale, path } = props;
    const { modelName } = page.__metadata;
    if (!modelName) {
        throw new Error(`page has no type, page '${props.path}'`);
    }
    const PageLayout = getComponent(modelName);
    if (!PageLayout) {
        throw new Error(`no page layout matching the page model: ${modelName}`);
    }
    const title = seoGenerateTitle(page, site);
    const metaTags = seoGenerateMetaTags(page, site);
    const metaDescription = seoGenerateMetaDescription(page, site);
    return (
        <>
            <Head>
                <title>{title}</title>
                <link rel="canonical" href={localizedUrl(path, locale)} />
                <link rel="alternate" hrefLang="el" href={localizedUrl(path, 'el')} />
                <link rel="alternate" hrefLang="en" href={localizedUrl(path, 'en')} />
                <link rel="alternate" hrefLang="x-default" href={localizedUrl(path, 'el')} />
                {metaDescription && <meta name="description" content={metaDescription} />}
                {metaTags.map((metaTag) => {
                    if (metaTag.format === 'property') {
                        // OpenGraph meta tags (og:*) should be have the format <meta property="og:…" content="…">
                        return <meta key={metaTag.property} property={metaTag.property} content={metaTag.content} />;
                    }
                    return <meta key={metaTag.property} name={metaTag.property} content={metaTag.content} />;
                })}
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                {site.favicon && <link rel="icon" href={site.favicon} />}
            </Head>
            <PageLayout page={page} site={site} />
        </>
    );
}

export function getStaticPaths({ locales }) {
    const data = allContent();
    const paths = resolveStaticPaths(data);
    return {
        paths: locales.flatMap((locale) =>
            paths.map((path) => ({ params: { slug: path.split('/').filter(Boolean) }, locale }))
        ),
        fallback: false
    };
}

export async function getStaticProps({ params, locale }) {
    const data = allContent(locale);
    const urlPath = '/' + (params.slug || []).join('/');
    const props = await resolveStaticProps(urlPath, data);
    return { props: { ...props, locale, path: urlPath } };
}

export default Page;
