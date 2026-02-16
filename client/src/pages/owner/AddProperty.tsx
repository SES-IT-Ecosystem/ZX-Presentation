import { useState } from 'react';
import { authFetch } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

export default function AddProperty() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    location: '',
    price: '',
    type: '',
  });

  const submit = async () => {
    await authFetch('/owner/properties', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        price: Number(form.price),
      }),
    });

    navigate('/owner/properties');
  };

  return (
    <div className="p-6 max-w-lg">
      <h1 className="text-xl font-bold mb-4">Add Property</h1>

      <input placeholder="Title" onChange={e => setForm({...form, title: e.target.value})} />
      <input placeholder="Location" onChange={e => setForm({...form, location: e.target.value})} />
      <input placeholder="Price" onChange={e => setForm({...form, price: e.target.value})} />
      <input placeholder="Type" onChange={e => setForm({...form, type: e.target.value})} />

      <button onClick={submit} className="mt-4">Save</button>
    </div>
  );
}
