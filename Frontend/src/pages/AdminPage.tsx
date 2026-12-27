import { useCallback, useEffect, useState, type SubmitEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types/models';

function AdminPage() {

  const { isAuthenticated, isAdmin, isLoading, token } = useAuth();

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
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <div>Please log in to access the admin page.</div>;
  }

  if (!isAdmin) {
    return <div>Admin access required.</div>;
  }

  return (
    <div>
      <h1>AdminPage</h1>
      {isFetching && <p>Loading products...</p>}
      {error && <p>{error}</p>}
      {!isFetching && !error && <p>Products loaded: {products.length}</p>}
      {submitError && <p>{submitError}</p>}

      <form onSubmit={handleCreate}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          required
        />
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          required
        />
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Price"
          min="0"
          required
        />
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          placeholder="Stock"
          min="0"
          step="1"
          required
        />
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Image URL"
          required
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create Product'}
        </button>
      </form>
      <ul>
        {products.map((product) => (
          <li key={product._id}>
            {editingProductId === product._id ? (
              <form onSubmit={(e) => handleUpdate(e, product._id)}>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
                <input
                  type="text"
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  required
                />
                <input
                  type="number"
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                  min="0"
                  required
                />
                <input
                  type="number"
                  value={editForm.stock}
                  onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                  min="0"
                  step="1"
                  required
                />
                <input
                  type="text"
                  value={editForm.imageUrl}
                  onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  required
                />
                <button type="submit" disabled={isSubmitting}>
                  Save
                </button>
                <button type="button" onClick={() => setEditingProductId(null)}>
                  Cancel
                </button>
              </form>
            ) : (
              <>
                {product.name} — {product.category} — ${product.price} (Stock: {product.stock})
                <button
                  type="button"
                  onClick={() => startEdit(product)}
                  disabled={isSubmitting}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(product._id)}
                  disabled={isSubmitting}
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminPage