#[[import React from 'react';

// Every value is a prop from model.json (ProfileCardModel). Nothing is copied into state.

// Tags and facts have no id of their own: key by content, plus a counter for repeats.
// (A multifield item's node name, item0..N, is its position: the dialog rewrites them on reorder.)
const keyed = (values, keyOf = (value) => value) => {
  const used = new Set();
  return values.map((value) => {
    const base = String(keyOf(value));
    let key = base;
    // Count up until the key is free, so a literal "aem#2" next to two "aem" can't collide.
    for (let n = 2; used.has(key); n += 1) key = `${base}#${n}`;
    used.add(key);
    return { key, value };
  });
};

export const ProfileCardEditConfig = {
  emptyLabel: 'Profile Card',
  isEmpty: (props) => !props || !props.name,
};

const ProfileCard = ({ name, featured, tags = [], facts = [] }) => (
  <div className={`profilecard${featured ? ' profilecard--featured' : ''}`}>
    <h3 className="profilecard__name">{name}</h3>
    {featured && <span className="profilecard__badge">Featured</span>}
    {tags.length > 0 && (
      <ul className="profilecard__tags">
        {keyed(tags).map((t) => (
          <li key={t.key}>{t.value}</li>
        ))}
      </ul>
    )}
    {facts.length > 0 && (
      <dl className="profilecard__facts">
        {/* keyed by label, so the key follows the fact when authors reorder */}
        {keyed(facts, (fact) => fact.label).map(({ key, value: fact }) => (
          <React.Fragment key={key}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </React.Fragment>
        ))}
      </dl>
    )}
  </div>
);

export default ProfileCard;
]]#