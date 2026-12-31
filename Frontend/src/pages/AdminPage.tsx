import { useCallback, useEffect, useState, type SubmitEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types/models';

function AdminPage() {

  const { isAuthenticated, isAdmin, isLoading, token, handleUnauthorized } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState<string>('');
  const [price, setPrice] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [stock, setStock] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');

  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    imageUrl: '',
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsFetching(true);
    setError(null);
    try {
      const res = await fetch('http://localhost:3000/products');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to fetch products');
      }
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated && isAdmin) {
      fetchProducts();
    }
  }, [isLoading, isAuthenticated, isAdmin, fetchProducts]);

  const handleCreate = async (e: SubmitEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('http://localhost:3000/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name,
          category,
          price: Number(price),
          stock: Number(stock),
          imageUrl,
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        throw new Error('Session expired. Please log in again.');
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to create product');
      }
      setName('');
      setPrice('');
      setCategory('');
      setStock('');
      setImageUrl('');
      await fetchProducts();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (productId: string) => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`http://localhost:3000/products/${productId}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (res.status === 401) {
        handleUnauthorized();
        throw new Error('Session expired. Please log in again.');
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to delete product');
      }
      await fetchProducts();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to delete product');
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (product: Product) => {
    setEditingProductId(product._id);
    setEditForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl ?? '',
    });
  };

  const handleUpdate = async (e: SubmitEvent, productId: string) => {
    e.preventDefault();
    if (!editingProductId) return;

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`http://localhost:3000/products/${productId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}), // just another way of checking the token
        },
        body: JSON.stringify({
          name: editForm.name,
          category: editForm.category,
          price: Number(editForm.price),
          stock: Number(editForm.stock),
          imageUrl: editForm.imageUrl,
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        throw new Error('Session expired. Please log in again.');
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update product');
      }
      setEditingProductId(null);
      await fetchProducts();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to update product');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="mx-auto max-w-5xl p-6 text-sm text-slate-500">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <div className="mx-auto max-w-5xl p-6 text-sm text-slate-600">Please log in to access the admin page.</div>;
  }

  if (!isAdmin) {
    return <div className="mx-auto max-w-5xl p-6 text-sm text-rose-700">Admin access required.</div>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-6 text-slate-800">
      <h1 className="text-xl font-semibold text-slate-900">AdminPage</h1>
      {isFetching && <p className="text-sm text-slate-500">Loading products...</p>}
      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}
      {!isFetching && !error && <p className="text-sm text-slate-600">Products loaded: {products.length}</p>}
      {submitError && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">{submitError}</p>}

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          required
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          required
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
        />
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          min="0"
          required
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
        />
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          min="0"
          step="1"
          required
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Image URL"
          required
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-50 transition hover:bg-slate-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
        >
          {isSubmitting ? 'Creating...' : 'Create Product'}
        </button>
      </form>
      <ul className="space-y-2.5">
        {products.map((product) => (
          <li key={product._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            {editingProductId === product._id ? (
              <form onSubmit={(e) => handleUpdate(e, product._id)} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                  className="min-w-36 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  required
                  className="min-w-32 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="number"
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                  min="0"
                  required
                  className="w-24 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="number"
                  value={editForm.stock}
                  onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                  min="0"
                  step="1"
                  required
                  className="w-24 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={editForm.imageUrl}
                  onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  required
                  className="min-w-40 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm text-slate-900 focus:border-slate-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-50 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProductId(null)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-slate-700">
                  {product.name} — {product.category} — ${product.price} (Stock: {product.stock})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(product)}
                    disabled={isSubmitting}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product._id)}
                    disabled={isSubmitting}
                    className="rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100/80 active:scale-[1.03] active:bg-rose-200/80 active:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminPage;