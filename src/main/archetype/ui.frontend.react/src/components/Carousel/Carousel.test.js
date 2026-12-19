#[[import { act, fireEvent, render } from '@testing-library/react';
import Carousel from './Carousel';

// Three slides, 1 s interval, outside the editor (autoplay is off while authoring).
const base = {
  cqItems: { a: { ':type': 'test/x' }, b: { ':type': 'test/x' }, c: { ':type': 'test/x' } },
  cqItemsOrder: ['a', 'b', 'c'],
  interval: '1000',
  isInEditor: false,
};

describe('Carousel autoplay reads the prop, not a copy in state', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  // One act per step, so React renders between two ticks as it does in a browser.
  const wait = (ms) => {
    for (let left = ms; left > 0; left -= 500) {
      act(() => jest.advanceTimersByTime(500));
    }
  };
  const active = ({ getAllByRole }) =>
    getAllByRole('tab').findIndex((tab) => tab.className.includes('--active'));

  it('advances when mounted with autoplay on', () => {
    const view = render(<Carousel {...base} autoplay={true} />);
    wait(2500);
    expect(active(view)).toBe(2);
  });

  it('advances when an author switches autoplay on after render', () => {
    const view = render(<Carousel {...base} autoplay={false} />);
    wait(2500);
    expect(active(view)).toBe(0);
    view.rerender(<Carousel {...base} autoplay={true} />);
    wait(2500);
    expect(active(view)).toBe(2);
  });

  it('pause stops it and play restarts it', () => {
    const view = render(<Carousel {...base} autoplay={true} />);
    fireEvent.click(view.getByLabelText('Pause'));
    wait(2500);
    expect(active(view)).toBe(0);
    fireEvent.click(view.getByLabelText('Play'));
    wait(1500);
    expect(active(view)).toBe(1);
  });

  it('never plays in the editor', () => {
    const view = render(<Carousel {...base} autoplay={true} isInEditor={true} />);
    wait(2500);
    expect(active(view)).toBe(0);
  });
});
]]#