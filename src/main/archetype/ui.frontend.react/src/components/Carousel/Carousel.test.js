#[[import React from 'react';
import Enzyme, { mount } from 'enzyme';
import Adapter from 'enzyme-adapter-react-16';
import Carousel from './Carousel';

Enzyme.configure({ adapter: new Adapter() });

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

  const active = (w) => w.find('Carousel').instance().state.activeIndex;

  it('advances when mounted with autoplay on', () => {
    const w = mount(<Carousel {...base} autoplay={true} />);
    jest.advanceTimersByTime(2500);
    expect(active(w)).toBe(2);
    w.unmount();
  });

  it('advances when an author switches autoplay on after render', () => {
    const w = mount(<Carousel {...base} autoplay={false} />);
    jest.advanceTimersByTime(2500);
    expect(active(w)).toBe(0);
    w.setProps({ autoplay: true });
    jest.advanceTimersByTime(2500);
    expect(active(w)).toBe(2);
    w.unmount();
  });

  it('keeps only the visitor choice in state: pause stops, play restarts', () => {
    const w = mount(<Carousel {...base} autoplay={true} />);
    expect(w.find('Carousel').instance().state.autoPlay).toBeUndefined();
    w.find('button[aria-label="Pause"]').simulate('click');
    jest.advanceTimersByTime(2500);
    expect(active(w)).toBe(0);
    w.find('button[aria-label="Play"]').simulate('click');
    jest.advanceTimersByTime(1500);
    expect(active(w)).toBe(1);
    w.unmount();
  });

  it('never plays in the editor', () => {
    const w = mount(<Carousel {...base} autoplay={true} isInEditor={true} />);
    jest.advanceTimersByTime(2500);
    expect(active(w)).toBe(0);
    w.unmount();
  });
});
]]#