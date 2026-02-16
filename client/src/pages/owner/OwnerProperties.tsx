import { useEffect, useState } from 'react';
import { authFetch } from '@/lib/api';

export default function OwnerProperties() {
  const [properties, setProperties] = useState<any[]>([]);

  useEffect(() => {
    authFetch('/owner/properties').then(setProperties);
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">My Properties</h1>

      {properties.map(p => (
        <div key={p.id} className="border p-4 rounded mb-3">
          <h2 className="font-semibold">{p.title}</h2>
          <p>{p.location}</p>
          <p>₹ {p.price}</p>
        </div>
      ))}
    </div>
  );
}
