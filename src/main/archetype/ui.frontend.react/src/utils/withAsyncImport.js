/*
 *  Copyright 2020 Adobe
 *
 *  Licensed under the Apache License, Version 2.0 (the "License");
 *  you may not use this file except in compliance with the License.
 *  You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the License is distributed on an "AS IS" BASIS,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the License for the specific language governing permissions and
 *  limitations under the License.
 */

import React, { lazy, Suspense } from 'react';

const ErrorMessage = () => <div>Error loading chunks!</div>;

const Skeleton = () => (
    <div className="loading-skeleton loading-skeleton__block" style={{ height: 1000 }} />
);

/**
 * Loads a component in its own chunk. A chunk that fails to load shows a message in its place;
 * without the catch, React would unmount the whole page.
 */
export const withAsyncImport = (asyncImport, Fallback = Skeleton) => {
    const LazyComponent = lazy(() => asyncImport().catch(() => ({ default: ErrorMessage })));

    return (props) => (
        <Suspense fallback={<Fallback />}>
            <LazyComponent {...props} />
        </Suspense>
    );
};

export default withAsyncImport;
