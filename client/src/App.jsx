import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = 'https://campusswap-367h.onrender.com/api';

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showSell, setShowSell] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ name: '', email: '', password: '' });
  const [form, setForm] = useState({
    title: '', category: 'Books', condition: 'Good', price: '', description: ''
  });
  const [ai, setAi] = useState({
    item: '', condition: 'Good', age: '', price: '', details: ''
  });
  const [loadingAI, setLoadingAI] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [toast, setToast] = useState('');

  const notify = message => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  };

  const loadItems = async () => {
    const { data } = await axios.get(`${API}/listings`, {
      params: { search, category }
    });
    setItems(data);
  };

  useEffect(() => {
    loadItems().catch(console.error);
  }, [search, category]);

  const submitAuth = async e => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API}/auth/${authMode}`, auth);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      notify(authMode === 'login' ? 'Welcome back to your cozy campus corner! ☁️' : 'Your CampusSwap account is ready! ♡');
    } catch (e) {
      notify(e.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  const createListing = async e => {
    e.preventDefault();
    if (!token) return notify('Please log in before publishing 🤎');

    try {
      await axios.post(
        `${API}/listings`,
        { ...form, price: Number(form.price) },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setShowSell(false);
      setForm({ title: '', category: 'Books', condition: 'Good', price: '', description: '' });
      setPhoto(null);
      setPhotoPreview('');
      setAi({ item: '', condition: 'Good', age: '', price: '', details: '' });
      await loadItems();
      notify('Your little treasure is ready for a new home! ✨');
    } catch (e) {
      notify(e.response?.data?.message || 'Could not publish listing. Please try again.');
    }
  };

  const generateDescription = async () => {
    if (!ai.item.trim()) return notify('Add your item name first, lovely! ♡');

    setLoadingAI(true);
    try {
      const { data } = await axios.post(`${API}/ai/description`, ai);
      setForm(f => ({
        ...f,
        title: ai.item,
        condition: ai.condition,
        price: ai.price,
        description: data.description
      }));
      notify('A little AI magic is ready! ✨');
    } catch (e) {
      notify(e.response?.data?.message || 'Could not generate a description right now.');
    } finally {
      setLoadingAI(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setToken('');
    notify('You have logged out. See you soon! ☁️');
  };

  const inputStyle = 'w-full rounded-xl border border-[#d8c2af] bg-[#fffaf4] px-3 py-3 text-[#5d4637] placeholder:text-[#a38a77] outline-none focus:border-[#8b6951] focus:ring-2 focus:ring-[#8b6951]/15';
  const buttonStyle = 'rounded-xl bg-[#795943] px-4 py-2 text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#624632] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60';

  return (
    <div
      className="min-h-screen bg-fixed bg-cover bg-center text-[#5d4637]"
      style={{ backgroundImage: "url('/campus-wallpaper.jpg')" }}
    >
      {toast && (
        <div className="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-2xl border border-[#d8c2af] bg-[#fff8ef]/95 px-5 py-3 text-center text-sm font-medium text-[#684b38] shadow-xl backdrop-blur-md">
          ✨ {toast}
        </div>
      )}

      <header className="sticky top-0 z-10 border-b border-[#c6a48e] bg-[#f7eee4]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <h1 className="text-2xl font-bold tracking-tight text-[#765440]">
            ☁ CampusSwap <span className="text-[#a77e62]">♡</span>
          </h1>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden text-sm sm:inline">Hi, {user.name} ♡</span>
                <button onClick={() => setShowSell(true)} className={buttonStyle}>
                  + Sell Item
                </button>
                <button onClick={logout} className="rounded-xl px-2 py-2 text-sm text-[#795943] hover:bg-[#ead8c7]">
                  Logout
                </button>
              </>
            ) : (
              <button onClick={() => setAuthMode('login')} className={buttonStyle}>
                Login ♡
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <section className="mb-8 rounded-3xl border border-[#e0cbbb] bg-[#fff8ef]/85 p-6 shadow-lg backdrop-blur-sm sm:p-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#9a765d]">
            A little campus treasure hunt ✨
          </p>
          <h2 className="text-3xl font-bold leading-tight text-[#654832] sm:text-4xl">
            Buy &amp; sell within your campus
          </h2>
          <p className="mt-3 max-w-2xl text-[#826956]">
            Find affordable second-hand treasures from other students — give your loved items a new home. ☁️
          </p>
        </section>

        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-[#e0cbbb] bg-[#fff8ef]/90 p-4 shadow-md backdrop-blur-sm sm:flex-row">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search for a little treasure..."
            className={inputStyle}
          />
          <select value={category} onChange={e => setCategory(e.target.value)} className={`${inputStyle} sm:w-48`}>
            <option>All</option>
            <option>Books</option>
            <option>Furniture</option>
            <option>Electronics</option>
            <option>Hostel</option>
            <option>Other</option>
          </select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(item => (
            <div key={item._id} className="rounded-2xl border border-[#e0cbbb] bg-[#fffaf4]/95 p-5 shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#ead8c7] px-3 py-1 text-xs font-medium text-[#795943]">
                  {item.category}
                </span>
                <span className="font-bold text-[#795943]">₹{item.price}</span>
              </div>
              <h3 className="mt-4 text-xl font-bold text-[#654832]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#826956]">{item.description}</p>
              <p className="mt-4 text-xs text-[#9a806b]">Condition: {item.condition}</p>
              <button
                onClick={() => notify(`Contact ${item.seller?.name || 'the seller'}: ${item.seller?.email || 'details unavailable'}`)}
                className="mt-4 w-full rounded-xl border border-[#b9957b] py-2 text-[#795943] transition hover:bg-[#ead8c7]"
              >
                Contact Seller ♡
              </button>
            </div>
          ))}
        </div>

        {!items.length && (
          <p className="rounded-2xl border border-[#e0cbbb] bg-[#fff8ef]/90 py-12 text-center text-[#826956] shadow-md">
            No treasures found just yet. Try another search! ☁️
          </p>
        )}
      </main>

      {!user && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#4b3428]/45 p-5 backdrop-blur-sm">
          <form onSubmit={submitAuth} className="w-full max-w-md rounded-3xl border border-[#e0cbbb] bg-[#fff8ef] p-6 shadow-2xl sm:p-8">
            <p className="mb-2 text-sm text-[#9a765d]">A cozy corner for campus finds ☁️</p>
            <h2 className="mb-5 text-2xl font-bold text-[#654832]">
              {authMode === 'login' ? 'Welcome back ♡' : 'Join CampusSwap'}
            </h2>
            {authMode === 'signup' && (
              <input placeholder="Name" required className={`${inputStyle} mb-3`} value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} />
            )}
            <input type="email" placeholder="Email" required className={`${inputStyle} mb-3`} value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} />
            <input type="password" placeholder="Password" required className={`${inputStyle} mb-4`} value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} />
            <button className={`${buttonStyle} w-full py-3`}>
              {authMode === 'login' ? 'Login ♡' : 'Create account ✨'}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="mt-4 text-sm text-[#795943] underline decoration-[#c6a48e] underline-offset-4"
            >
              {authMode === 'login' ? 'New here? Create an account' : 'Already have an account? Login'}
            </button>
          </form>
        </div>
      )}

      {showSell && (
        <div className="fixed inset-0 z-20 flex items-center justify-center overflow-auto bg-[#4b3428]/45 p-4 backdrop-blur-sm sm:p-5">
          <div className="my-6 w-full max-w-2xl rounded-3xl border border-[#e0cbbb] bg-[#fff8ef] p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#9a765d]">Pass a treasure along ✨</p>
                <h2 className="text-2xl font-bold text-[#654832]">Sell an Item</h2>
              </div>
              <button onClick={() => setShowSell(false)} className="rounded-full px-3 py-2 text-[#795943] hover:bg-[#ead8c7]" aria-label="Close sell form">✕</button>
            </div>

            <div className="mt-5 rounded-2xl border border-[#e0cbbb] bg-[#f3e5d7] p-4">
              <h3 className="font-semibold text-[#654832]">✨ Let AI help with your description</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input placeholder="Item name" className={inputStyle} value={ai.item} onChange={e => setAi({ ...ai, item: e.target.value })} />
                <select className={inputStyle} value={ai.condition} onChange={e => setAi({ ...ai, condition: e.target.value })}>
                  <option>New</option>
                  <option>Like New</option>
                  <option>Good</option>
                  <option>Used</option>
                </select>
                <input placeholder="Age (e.g. 1 year)" className={inputStyle} value={ai.age} onChange={e => setAi({ ...ai, age: e.target.value })} />
                <input placeholder="Price (₹)" className={inputStyle} value={ai.price} onChange={e => setAi({ ...ai, price: e.target.value })} />
              </div>
              <textarea placeholder="Extra details (optional)" className={`${inputStyle} mt-3`} rows="3" value={ai.details} onChange={e => setAi({ ...ai, details: e.target.value })} />
              <button type="button" onClick={generateDescription} disabled={loadingAI} className={`${buttonStyle} mt-3`}>
                {loadingAI ? 'Creating a little magic...' : '✨ Generate Description'}
              </button>
            </div>

            <form onSubmit={createListing} className="mt-5 space-y-3">
              <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-[#b9957b] bg-[#fdf5ec] p-6 text-center transition hover:bg-[#f3e5d7]">
                <span className="font-semibold text-[#795943]">📷 Click to upload item photo</span>
                <p className="mt-1 text-sm text-[#9a806b]">Choose a photo from your device</p>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setPhoto(file);
                    setPhotoPreview(URL.createObjectURL(file));
                  }}
                />
              </label>

              {photoPreview && (
                <div className="flex flex-col items-center gap-2">
                  <img src={photoPreview} alt="Item preview" className="h-40 w-40 rounded-2xl border border-[#e0cbbb] object-cover shadow-md" />
                  <button
                    type="button"
                    onClick={() => {
                      setPhoto(null);
                      setPhotoPreview('');
                    }}
                    className="text-sm text-[#98604d] underline"
                  >
                    Remove photo
                  </button>
                </div>
              )}

              <input required placeholder="Item title" className={inputStyle} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <select className={inputStyle} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  <option>Books</option>
                  <option>Furniture</option>
                  <option>Electronics</option>
                  <option>Hostel</option>
                  <option>Other</option>
                </select>
                <input required type="number" min="0" placeholder="Price (₹)" className={inputStyle} value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
              </div>
              <textarea required placeholder="Description" className={inputStyle} rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              <button className="w-full rounded-xl bg-[#795943] py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#624632] hover:shadow-lg">
                Publish Listing ✨
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
