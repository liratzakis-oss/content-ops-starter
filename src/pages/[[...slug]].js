import React from 'react';
import Head from 'next/head';
import { localizeContent } from '../utils/translations';
import { allContent } from '../utils/local-content';
import { getComponent } from '../components/components-registry';
import { resolveStaticProps } from '../utils/static-props-resolvers';
import { resolveStaticPaths } from '../utils/static-paths-resolvers';
import { seoGenerateTitle, seoGenerateMetaTags, seoGenerateMetaDescription } from '../utils/seo-utils';

function Page(props) {
    const { page, site, locale = 'el', localizedPath = '/' } = props;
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
                <link rel="alternate" hrefLang="el" href={'https://growexpert.gr' + localizedPath} />
                <link rel="alternate" hrefLang="en" href={'https://growexpert.gr/en' + localizedPath} />
                <link rel="alternate" hrefLang="x-default" href={'https://growexpert.gr' + localizedPath} />
                <link rel="canonical" href={'https://growexpert.gr' + (locale === 'en' ? '/en' : '') + localizedPath} />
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

export function getStaticPaths() {
    const data = allContent();
    const paths = resolveStaticPaths(data);
    return { paths: paths.flatMap((path) => [{ params: { slug: path.split('/').filter(Boolean) } }, { params: { slug: ['en', ...path.split('/').filter(Boolean)] } }]), fallback: false };
}

export async function getStaticProps({ params }) {
    const data = allContent();
    const slug = params.slug || []; const locale = slug[0] === 'en' ? 'en' : 'el'; const urlPath = '/' + (locale === 'en' ? slug.slice(1) : slug).join('/');
    const props = await resolveStaticProps(urlPath, data);
    return { props: { ...localizeContent(props, locale), locale, localizedPath: urlPath === '/' ? '/' : urlPath.replace(/\/$/, '') + '/' } };
}

export default Page;
