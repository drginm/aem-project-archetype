#[[import { Constants, ModelManager } from '@adobe/aem-spa-page-model-manager';
import { createBrowserHistory } from 'history';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'react-router-dom';
import App from './App';
import './components/import-components';
import './index.css';

// Without a page model there is nothing to render. Say what is missing instead of failing silently.
const showModelError = (error) => {
    const status = error && error.response ? `HTTP ${error.response.status}` : error;
    const host = process.env.REACT_APP_API_HOST;
    throw new Error(
        `The page model didn't load (${status}).` +
        (host ? ` Check that AEM is running at ${host} and that this project is deployed to it.` : '')
    );
};

const renderApp = () => {
    ModelManager.initialize().then(pageModel => {
        const history = createBrowserHistory();
        createRoot(document.getElementById('spa-root')).render(
            <Router history={history}>
                <App
                    history={history}
                    cqChildren={pageModel[Constants.CHILDREN_PROP]}
                    cqItems={pageModel[Constants.ITEMS_PROP]}
                    cqItemsOrder={pageModel[Constants.ITEMS_ORDER_PROP]}
                    cqPath={pageModel[Constants.PATH_PROP]}
                    locationPathname={window.location.pathname}
                />
            </Router>
        );
    }, showModelError);
};

document.addEventListener('DOMContentLoaded', () => {

    renderApp();
});
]]#