#[[import { render } from '@testing-library/react';
import { EditorContext, MapTo } from '@adobe/aem-react-editable-components';
import { ModelManager } from '@adobe/aem-spa-page-model-manager';
import BasicContainer from './BasicContainer';

MapTo('test/leaf')(({ text }) => <p className="leaf">{text}</p>);

const cqItems = {
  a: { ':type': 'test/leaf', text: 'First' },
  b: { ':type': 'test/leaf', text: 'Second' },
};

describe('BasicContainer', () => {
  beforeAll(() => {
    jest.spyOn(ModelManager, 'addListener').mockImplementation(() => {});
    jest.spyOn(ModelManager, 'removeListener').mockImplementation(() => {});
  });
  afterAll(() => jest.restoreAllMocks());

  const texts = (container) => [...container.querySelectorAll('.leaf')].map((leaf) => leaf.textContent);

  it('renders its children in :itemsOrder, and follows a reorder', () => {
    const props = { cqPath: '/c', cqItems };
    const { container, rerender } = render(<BasicContainer {...props} cqItemsOrder={['a', 'b']} />);
    expect(texts(container)).toEqual(['First', 'Second']);

    rerender(<BasicContainer {...props} cqItemsOrder={['b', 'a']} />);
    expect(texts(container)).toEqual(['Second', 'First']);
  });

  it('marks itself and its children for the editor, with a drop placeholder', () => {
    const { container } = render(
      <EditorContext.Provider value={true}>
        <BasicContainer cqPath="/c" cqItems={cqItems} cqItemsOrder={['a', 'b']} isInEditor={true} />
      </EditorContext.Provider>
    );
    expect(container.querySelector('.cmp-basiccontainer')).toHaveAttribute('data-cq-data-path', '/c');
    expect(container.querySelector('[data-cq-data-path="/c/a"] .leaf')).toBeInTheDocument();
    expect(container.querySelector('[data-cq-data-path="/c/*"]')).toBeInTheDocument();
  });
});
]]#