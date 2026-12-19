#[[/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
 ~ Copyright 2020 Adobe Systems Incorporated
 ~
 ~ Licensed under the Apache License, Version 2.0 (the "License");
 ~ you may not use this file except in compliance with the License.
 ~ You may obtain a copy of the License at
 ~
 ~     http://www.apache.org/licenses/LICENSE-2.0
 ~
 ~ Unless required by applicable law or agreed to in writing, software
 ~ distributed under the License is distributed on an "AS IS" BASIS,
 ~ WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 ~ See the License for the specific language governing permissions and
 ~ limitations under the License.
 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~*/

import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { withRoute } from './RouteHelper';

const Content = ({ cqModel, match }) => (
  <div className="route-content" data-title={cqModel && cqModel.title} data-match={match && match.url} />
);

const renderAt = (url, props, extension) => {
  const Routed = withRoute(Content, extension);
  const { container } = render(
    <MemoryRouter initialEntries={[url]}>
      <Routed {...props} />
    </MemoryRouter>
  );
  return container.querySelector('.route-content');
};

describe('withRoute ->', () => {
  const cqPath = '/content/custom';
  const cqModel = { title: 'Page Title Test' };

  it('should render the component without a route when there is no cqPath', () => {
    const content = renderAt('/anywhere', { cqModel });
    expect(content).toHaveAttribute('data-title', 'Page Title Test');
    expect(content).not.toHaveAttribute('data-match');
  });

  it('should pass both its own props and the route props', () => {
    const content = renderAt(cqPath, { cqPath, cqModel });
    expect(content).toHaveAttribute('data-title', 'Page Title Test');
    expect(content).toHaveAttribute('data-match', cqPath);
  });

  it.each(['/content/custom', '/content/custom.html', '/editor.html/content/custom.html'])(
    'should match %s',
    (url) => {
      expect(renderAt(url, { cqPath })).not.toBeNull();
    }
  );

  it.each(['/content/other.html', '/content/custom/child.html', '/content/custom.json'])(
    'should not match %s',
    (url) => {
      expect(renderAt(url, { cqPath })).toBeNull();
    }
  );

  it('should use the given extension', () => {
    expect(renderAt('/content/custom.extension', { cqPath }, 'extension')).not.toBeNull();
    expect(renderAt('/content/custom.html', { cqPath }, 'extension')).toBeNull();
  });
});
]]#