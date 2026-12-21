import { useState } from 'react';
import { MenuItem } from '../data/bakeryData';

interface MenuVisualProps {
  item: MenuItem;
  className?: string;
}

export function MenuVisual({ item, className = 'w-full h-full' }: MenuVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src={item.img}
        alt={item.name}
        referrerPolicy="no-referrer"
        className={`${className} object-cover transition duration-300 group-hover:scale-105`}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className={`${className} flex items-center justify-center bg-sand p-4`}>
      <span className="font-serif font-bold text-xs text-pastry text-center">{item.name}</span>
    </div>
  );
}
