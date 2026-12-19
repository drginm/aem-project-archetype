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
import extractModelId from '../../utils/extract-model-id';
import Text from './Text';

describe('Text ->', () => {
  const CONTENT_PATH = '/content/test/cq/path';
  const TEXT_DATA_STR = 'dummy string text';
  const TEXT_DATA = `<span class="text-data-selector">${TEXT_DATA_STR}</span>`;
  const richText = (container) => container.querySelector('[data-rte-editelement]');

  it('should render the text component with no parameter', () => {
    const { container } = render(<Text />);
    expect(container.childElementCount).toEqual(1);
    expect(richText(container)).toBeNull();
  });

  it('should render the text component that contains the provided text as a string', () => {
    const { container } = render(<Text text={TEXT_DATA} />);
    expect(container.childElementCount).toEqual(1);
    expect(richText(container)).toBeNull();
    expect(container.firstChild).toHaveTextContent(TEXT_DATA);
    expect(container.querySelector('.text-data-selector')).toBeNull();
  });

  it('should render the text component that contains the provided text as a DOM structure', () => {
    const { container } = render(<Text text={TEXT_DATA} richText={true} />);
    expect(container.childElementCount).toEqual(1);
    expect(richText(container)).not.toBeNull();
    expect(container.querySelector('.text-data-selector').innerHTML).toBe(TEXT_DATA_STR);
  });

  it('should render the text as a rich text component', () => {
    const { container } = render(<Text richText={true} />);
    expect(container.childElementCount).toEqual(1);
    expect(richText(container)).not.toBeNull();
  });

  it('should render the text as a rich text component with a given id', () => {
    const { container } = render(<Text cqPath={CONTENT_PATH} richText={true} />);
    expect(container.childElementCount).toEqual(1);
    expect(richText(container)).toHaveAttribute('id', extractModelId(CONTENT_PATH));
  });
});
]]#