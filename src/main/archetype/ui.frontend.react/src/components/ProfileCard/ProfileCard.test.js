#[[import React from 'react';
import { render } from '@testing-library/react';
import ProfileCard, { ProfileCardEditConfig } from './ProfileCard';

const props = {
  name: 'Ada',
  featured: true,
  tags: ['java', 'react', 'java'],
  // the model.json shape: no id, the item node names aren't exported
  facts: [
    { label: 'Role', value: 'Engineer' },
    { label: 'City', value: 'Lima' },
  ],
};

describe('ProfileCard', () => {
  it('renders every field type from model.json props', () => {
    const { container, getByText } = render(<ProfileCard {...props} />);
    expect(getByText('Ada')).toBeInTheDocument();
    expect(getByText('Featured')).toBeInTheDocument();
    expect([...container.querySelectorAll('.profilecard__tags li')].map((li) => li.textContent))
      .toEqual(['java', 'react', 'java']);
    expect([...container.querySelectorAll('dt')].map((dt) => dt.textContent)).toEqual(['Role', 'City']);
  });

  it('follows the new order when facts are reordered', () => {
    const { container, rerender } = render(<ProfileCard {...props} />);
    rerender(<ProfileCard {...props} facts={[props.facts[1], props.facts[0]]} />);
    expect([...container.querySelectorAll('dt')].map((dt) => dt.textContent)).toEqual(['City', 'Role']);
  });

  it('keeps each fact on its own key when two facts swap', () => {
    const { container, getByText, rerender } = render(<ProfileCard {...props} />);
    const role = getByText('Role');
    // After a dialog reorder, model.json lists City first.
    rerender(<ProfileCard {...props} facts={[props.facts[1], props.facts[0]]} />);
    // Same <dt> element, moved: the key followed the item. A position key would reuse the
    // first <dt> and only change its text to "City".
    expect(getByText('Role')).toBe(role);
    expect(container.querySelectorAll('dt')[1]).toBe(role);
  });

  it('gives every tag its own key, even a literal "aem#2" next to two "aem"', () => {
    const errors = jest.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<ProfileCard name="Ada" tags={['aem', 'aem#2', 'aem']} />);
    expect([...container.querySelectorAll('.profilecard__tags li')].map((li) => li.textContent))
      .toEqual(['aem', 'aem#2', 'aem']);
    // React reports a duplicate key with console.error ("Encountered two children with the same key").
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('shows no badge when featured is false and no lists when they are empty', () => {
    const { container, queryByText } = render(<ProfileCard name="Ada" featured={false} />);
    expect(queryByText('Featured')).toBeNull();
    expect(container.querySelector('ul')).toBeNull();
    expect(container.querySelector('dl')).toBeNull();
  });

  it('is empty for the editor placeholder until a name is authored', () => {
    expect(ProfileCardEditConfig.isEmpty({})).toBe(true);
    expect(ProfileCardEditConfig.isEmpty({ name: 'Ada' })).toBe(false);
  });
});
]]#