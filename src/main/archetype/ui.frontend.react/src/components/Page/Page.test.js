/*~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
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
import Page from './Page';

describe('Page ->', () => {
  it('should render the page component with no parameter', () => {
    const { container } = render(<Page />);
    expect(container.childElementCount).toEqual(1);
    expect(container.querySelector('.page')).not.toBeNull();
  });

  it('should render the page component with extra class names', () => {
    const { container } = render(<Page cssClassNames="test-class-names" />);
    expect(container.childElementCount).toEqual(1);
    expect(container.querySelector('.page.test-class-names')).not.toBeNull();
  });
});
