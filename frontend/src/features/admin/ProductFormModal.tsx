import { Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { createAdminProduct, updateAdminProduct, uploadProductImage } from '../../api/admin';
import { ApiError, resolveProductImageUrl } from '../../api/client';
import { es } from '../../i18n/es';
import type { AdminProduct, ProductCategory } from '../../types/storefront';

interface ProductFormModalProps {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORIES: ProductCategory[] = ['desserts', 'savory', 'drinks', 'combos'];

export function ProductFormModal({ product, onClose, onSaved }: ProductFormModalProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? 'desserts');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [imageUrl, setImageUrl] = useState(
    product?.image_url ?? '/images/products/quesillo-tradicional.svg',
  );
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const result = await uploadProductImage(file);
      setImageUrl(result.image_url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No pudimos subir la imagen.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const parsedPrice = Number.parseFloat(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Ingresá un precio en ARS mayor a 0.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        category,
        price: parsedPrice,
        image_url: imageUrl.trim(),
        is_available: isAvailable,
      };
      if (product) {
        await updateAdminProduct(product.id, payload);
      } else {
        await createAdminProduct(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No pudimos guardar el producto.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product ? es.admin.form.editTitle : es.admin.form.createTitle}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-stone-950/70 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h3 className="text-lg font-extrabold text-stone-900">
            {product ? es.admin.form.editTitle : es.admin.form.createTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.admin.form.cancel}
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin-prod-name" className="block text-sm font-semibold text-stone-800">
              {es.admin.form.nameLabel}
            </label>
            <input
              id="admin-prod-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>

          <div>
            <label htmlFor="admin-prod-desc" className="block text-sm font-semibold text-stone-800">
              {es.admin.form.descriptionLabel}
            </label>
            <textarea
              id="admin-prod-desc"
              required
              minLength={5}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-amber-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-prod-cat" className="block text-sm font-semibold text-stone-800">
                {es.admin.form.categoryLabel}
              </label>
              <select
                id="admin-prod-cat"
                value={category}
                onChange={(event) => setCategory(event.target.value as ProductCategory)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {es.catalog.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-prod-price" className="block text-sm font-semibold text-stone-800">
                {es.admin.form.priceLabel}
              </label>
              <input
                id="admin-prod-price"
                type="number"
                required
                min={1}
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-stone-200 bg-stone-50 p-3.5">
            <span className="block text-sm font-semibold text-stone-800">
              {es.admin.form.imageLabel}
            </span>
            <div className="flex items-center gap-3">
              {imageUrl && (
                <img
                  src={resolveProductImageUrl(imageUrl)}
                  alt={name || 'Vista previa'}
                  className="h-14 w-14 rounded-xl bg-amber-50 object-cover"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? es.admin.form.uploading : es.admin.form.uploadButton}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => void handleFileChange(event)}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              id="admin-prod-img-url"
              type="text"
              required
              aria-label={es.admin.form.imageUrlLabel}
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className="w-full rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-700 outline-none focus:border-amber-600"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-semibold text-stone-800">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(event) => setIsAvailable(event.target.checked)}
              className="h-4 w-4 rounded accent-amber-700"
            />
            {es.admin.form.availableLabel}
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              {es.admin.form.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="min-h-11 rounded-xl bg-amber-700 px-5 py-2 text-sm font-bold text-white hover:bg-amber-800 disabled:opacity-50"
            >
              {product ? es.admin.form.save : es.admin.form.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
