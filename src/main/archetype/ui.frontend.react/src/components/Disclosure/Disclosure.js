#[[import React, { useState } from 'react';
import { MapTo } from '@adobe/aem-react-editable-components';

// title and text: authored, from model.json. open: this visitor's click.
const Disclosure = ({ title, text }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="disclosure">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}
      </button>
      {open && <p>{text}</p>}
    </div>
  );
};

export default MapTo(']]#${appId}#[[/components/disclosure')(Disclosure, {
  emptyLabel: 'Disclosure',
  isEmpty: (props) => !props || !props.title,
});
]]#