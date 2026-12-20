import { useRouter } from 'next/router';
import { translateText, localeFromPath } from '../../../utils/translations';
import * as React from 'react';
import { ALGOLIA_APP_ID, ALGOLIA_SEARCH_API_KEY, buildIndexName } from '../../../utils/indexer/consts';
import algoliasearch from 'algoliasearch';
import { getAlgoliaResults } from '@algolia/autocomplete-js';
import '@algolia/autocomplete-theme-classic';
import BaseAutoComplete from './BaseAutoComplete';

const searchClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_SEARCH_API_KEY);

export default function AutoCompletePosts() {
    const locale = localeFromPath(useRouter().asPath);
    const localizedUrl = (url) => {
        if (typeof url !== 'string') return url;
        return url.startsWith('/') && !url.startsWith('//') && locale === 'en' ? '/en' + url : url;
    };
    return (
        <BaseAutoComplete
            openOnFocus={true}
            placeholder={translateText('Search in posts...', locale)}
            getSources={({ query }) => [
                {
                    sourceId: 'posts',
                    getItems() {
                        return getAlgoliaResults({
                            searchClient,
                            queries: [
                                {
                                    indexName: buildIndexName(),
                                    query
                                }
                            ]
                        });
                    },
                    templates: {
                        item({ item, components }) {
                            return <ResultItem hit={item} components={components} locale={locale} url={localizedUrl(item.url)} />;
                        }
                    },
                    getItemUrl({ item }) {
                        return localizedUrl(item.url);
                    }
                }
            ]}
            onSelect={({ item }) => {
                if (item.url) {
                    window.location.href = localizedUrl(item.url);
                }
            }}
        />
    );
}

export function ResultItem({ hit, components, locale = 'en', url = hit.url }) {
    return (
        <a href={url} className="aa-ItemLink" tabIndex="0">
            <div className="aa-ItemContent">
                <div className="aa-ItemTitle">
                    {locale === 'en' ? <components.Highlight hit={hit} attribute="title" /> : translateText(hit.title, locale)}
                </div>
            </div>
        </a>
    );
}
