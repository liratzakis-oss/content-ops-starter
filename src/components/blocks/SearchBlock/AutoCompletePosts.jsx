import * as React from 'react';
import { useRouter } from 'next/router';
import { ALGOLIA_APP_ID, ALGOLIA_SEARCH_API_KEY, buildIndexName } from '../../../utils/indexer/consts';
import algoliasearch from 'algoliasearch';
import { getAlgoliaResults } from '@algolia/autocomplete-js';
import '@algolia/autocomplete-theme-classic';
import BaseAutoComplete from './BaseAutoComplete';

const searchClient = ALGOLIA_APP_ID && ALGOLIA_SEARCH_API_KEY ? algoliasearch(ALGOLIA_APP_ID, ALGOLIA_SEARCH_API_KEY) : null;

function searchText(value) {
    return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ');
}

export default function AutoCompletePosts({ posts = [] }) {
    const { locale } = useRouter();
    const isGreek = locale === 'el';
    const useLocalSearch = isGreek || !searchClient;
    const resultUrl = (url) => (locale === 'en' && /^\/(?!\/)/.test(url) ? `/en${url}` : url);
    return (
        <BaseAutoComplete
            openOnFocus={true}
            placeholder={isGreek ? 'Αναζήτηση στα άρθρα…' : 'Search in posts...'}
            translations={
                isGreek
                    ? {
                          clearButtonTitle: 'Εκκαθάριση',
                          detachedCancelButtonText: 'Ακύρωση',
                          detachedSearchButtonTitle: 'Αναζήτηση',
                          submitButtonTitle: 'Αναζήτηση'
                      }
                    : undefined
            }
            getSources={({ query }) => [
                {
                    sourceId: 'posts',
                    getItems() {
                        if (useLocalSearch) {
                            const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
                            return posts.filter(({ title, excerpt }) => {
                                const text = searchText(`${title} ${excerpt}`);
                                return terms.every((term) => text.includes(term));
                            }).slice(0, 8);
                        }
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
                            return <ResultItem hit={item} href={resultUrl(item.url)} components={useLocalSearch ? null : components} />;
                        }
                    },
                    getItemUrl({ item }) {
                        return resultUrl(item.url);
                    }
                }
            ]}
            onSelect={({ item }) => {
                if (item.url) {
                    window.location.href = resultUrl(item.url);
                }
            }}
        />
    );
}

export function ResultItem({ hit, href = hit.url, components }) {
    return (
        <a href={href} className="aa-ItemLink" tabIndex={0}>
            <div className="aa-ItemContent">
                <div className="aa-ItemTitle">
                    {components ? <components.Highlight hit={hit} attribute="title" /> : hit.title}
                </div>
            </div>
        </a>
    );
}
