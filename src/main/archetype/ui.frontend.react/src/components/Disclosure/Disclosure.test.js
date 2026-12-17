#[[import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { ComponentMapping } from '@adobe/aem-react-editable-components';
import { ModelManager } from '@adobe/aem-spa-page-model-manager';
import './Disclosure';

describe('Disclosure', () => {
  beforeAll(() => {
    jest.spyOn(ModelManager, 'addListener').mockImplementation(() => {});
    jest.spyOn(ModelManager, 'removeListener').mockImplementation(() => {});
  });
  afterAll(() => jest.restoreAllMocks());

  const Mapped = () => ComponentMapping.get(']]#${appId}#[[/components/disclosure');

  it('is mapped to its resource type', () => {
    expect(Mapped()).toBeTruthy();
  });

  it('opens on click and keeps open when the author changes the title', () => {
    const C = Mapped();
    const { getByRole, queryByText, rerender } = render(<C title="Shipping" text="Two days" cqPath="/x" />);
    expect(queryByText('Two days')).toBeNull();
    expect(getByRole('button')).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(getByRole('button'));
    expect(queryByText('Two days')).toBeInTheDocument();

    // An author edit arrives as new props; the authored title shows, the visitor's open state stays.
    rerender(<C title="Delivery" text="Two days" cqPath="/x" />);
    expect(getByRole('button')).toHaveTextContent('Delivery');
    expect(queryByText('Two days')).toBeInTheDocument();
  });
});
]]#