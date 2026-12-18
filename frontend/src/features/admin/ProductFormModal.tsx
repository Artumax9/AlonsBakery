import { AlertCircle, ArrowDown, ArrowUp, Star, Trash2, Upload, X } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { createAdminProduct, updateAdminProduct, uploadProductImage } from '../../api/admin';
import { ApiError, resolveProductImageUrl } from '../../api/client';
import { es, MAX_PRODUCT_IMAGES } from '../../i18n/es';
import type { AdminProduct, ProductCategory } from '../../types/storefront';

interface ProductFormModalProps {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: () => void;
}

const CATEGORIES: ProductCategory[] = ['desserts', 'savory', 'drinks', 'combos'];
const DEFAULT_IMAGE_URL = '/images/products/quesillo-tradicional.svg';

export function ProductFormModal({ product, onClose, onSaved }: ProductFormModalProps) {
  const initialImages =
    product?.images && product.images.length > 0
      ? [...product.images]
      : [product?.image_url ?? DEFAULT_IMAGE_URL];

  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? 'desserts');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [images, setImages] = useState<string[]>(initialImages);
  const [newUrlInput, setNewUrlInput] = useState('');
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    const remainingSlots = MAX_PRODUCT_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setError(es.admin.form.maxImagesError);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const filesToUpload = files.slice(0, remainingSlots);
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        const result = await uploadProductImage(file);
        uploadedUrls.push(result.image_url);
      }
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, MAX_PRODUCT_IMAGES));
      if (files.length > remainingSlots) {
        setError(es.admin.form.maxImagesError);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No pudimos subir la imagen.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = () => {
    const trimmed = newUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= MAX_PRODUCT_IMAGES) {
      setError(es.admin.form.maxImagesError);
      return;
    }
    setError(null);
    setImages((prev) => [...prev, trimmed]);
    setNewUrlInput('');
  };

  const handleSetPrimary = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    setImages((prev) => {
      const chosen = prev[index];
      return [chosen, ...prev.filter((_, i) => i !== index)];
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleRemoveImage = (index: number) => {
    if (images.length <= 1) {
      setError(es.admin.form.minImagesError);
      return;
    }
    setError(null);
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('El nombre del producto debe tener al menos 2 caracteres.');
      return;
    }
    if (description.trim().length < 5) {
      setError('La descripción debe tener al menos 5 caracteres.');
      return;
    }
    const parsedPrice = Number.parseFloat(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Ingresá un precio en ARS mayor a 0.');
      return;
    }
    if (images.length === 0) {
      setError(es.admin.form.minImagesError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        category,
        price: parsedPrice,
        image_url: images[0],
        images,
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
      className="fixed inset-0 z-[60] flex items-end justify-center bg-[#141413]/75 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-white shadow-2xl sm:max-w-xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#D6D1C9] px-5 py-4">
          <h3 className="text-xl font-extrabold text-[#141413]">
            {product ? es.admin.form.editTitle : es.admin.form.createTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={es.admin.form.cancel}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#141413] transition-colors hover:bg-[#F4F2EE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border-2 border-[#991B1B] bg-[#FEF2F2] p-3.5 text-sm font-semibold text-[#7F1D1D]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="admin-prod-name" className="block text-base font-bold text-[#141413]">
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
              className="mt-1.5 min-h-11 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2 text-base text-[#141413]"
            />
          </div>

          <div>
            <label htmlFor="admin-prod-desc" className="block text-base font-bold text-[#141413]">
              {es.admin.form.descriptionLabel}
            </label>
            <textarea
              id="admin-prod-desc"
              required
              minLength={5}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="mt-1.5 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2 text-base text-[#141413]"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-prod-cat" className="block text-base font-bold text-[#141413]">
                {es.admin.form.categoryLabel}
              </label>
              <select
                id="admin-prod-cat"
                value={category}
                onChange={(event) => setCategory(event.target.value as ProductCategory)}
                className="mt-1.5 min-h-11 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3 py-2 text-base text-[#141413]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {es.catalog.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="admin-prod-price" className="block text-base font-bold text-[#141413]">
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
                className="tabular-nums mt-1.5 min-h-11 w-full rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2 text-base text-[#141413]"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border-2 border-[#D6D1C9] bg-[#FAF8F5] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-bold text-[#141413]">
                {es.admin.form.imageLabel}
              </span>
              <span className="tabular-nums text-sm font-semibold text-[#3F3F46]">
                {es.admin.form.imageLimitHint(images.length)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-[#003876] bg-white px-4 py-2 text-sm font-bold text-[#003876] transition-colors hover:bg-[#EFF6FF] ${
                  images.length >= MAX_PRODUCT_IMAGES ? 'pointer-events-none opacity-50' : ''
                }`}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? es.admin.form.uploading : es.admin.form.uploadButton}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading || images.length >= MAX_PRODUCT_IMAGES}
                  onChange={(event) => void handleFileChange(event)}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="admin-prod-add-url"
                type="text"
                aria-label={es.admin.form.addUrlLabel}
                placeholder={es.admin.form.addUrlPlaceholder}
                value={newUrlInput}
                onChange={(event) => setNewUrlInput(event.target.value)}
                className="min-h-11 flex-1 rounded-xl border-2 border-[#8E887F] bg-white px-3.5 py-2 text-sm text-[#141413] placeholder:text-[#52525B]"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                disabled={!newUrlInput.trim() || images.length >= MAX_PRODUCT_IMAGES}
                className="min-h-11 rounded-xl border-2 border-[#8E887F] bg-white px-4 py-2 text-sm font-bold text-[#141413] transition-colors hover:bg-[#F4F2EE] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {es.admin.form.addUrlButton}
              </button>
            </div>

            <ul className="space-y-2">
              {images.map((imgUrl, index) => (
                <li
                  key={`${imgUrl}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#D6D1C9] bg-white p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={resolveProductImageUrl(imgUrl)}
                      alt={`${name || 'Producto'} ${index + 1}`}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-lg border border-[#D6D1C9] bg-[#FAF8F5] object-cover"
                    />
                    <div className="min-w-0">
                      {index === 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#003876] px-2.5 py-0.5 text-xs font-bold text-white">
                          <Star className="h-3 w-3" aria-hidden="true" />
                          {es.admin.form.primaryBadge}
                        </span>
                      )}
                      <p className="mt-0.5 max-w-[200px] truncate text-xs font-medium text-[#3F3F46]">
                        {imgUrl}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(index)}
                        className="min-h-9 rounded-lg border border-[#003876] bg-[#EFF6FF] px-2.5 py-1 text-xs font-bold text-[#003876] transition-colors hover:bg-[#DBEAFE]"
                      >
                        {es.admin.form.setPrimary}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMove(index, -1)}
                      aria-label={es.admin.form.moveUp}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#8E887F] text-[#141413] hover:bg-[#F4F2EE] disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      disabled={index === images.length - 1}
                      onClick={() => handleMove(index, 1)}
                      aria-label={es.admin.form.moveDown}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#8E887F] text-[#141413] hover:bg-[#F4F2EE] disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      disabled={images.length <= 1}
                      onClick={() => handleRemoveImage(index)}
                      aria-label={es.admin.form.removeImage}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#991B1B] text-[#7F1D1D] hover:bg-[#FEF2F2] disabled:opacity-35"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <label className="flex items-center gap-2.5 text-base font-bold text-[#141413]">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(event) => setIsAvailable(event.target.checked)}
              className="h-5 w-5 rounded accent-[#003876]"
            />
            {es.admin.form.availableLabel}
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border-2 border-[#8E887F] bg-white px-4 py-2 text-base font-bold text-[#141413] hover:bg-[#F4F2EE]"
            >
              {es.admin.form.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="min-h-11 rounded-xl bg-[#003876] px-5 py-2 text-base font-bold text-white hover:bg-[#002752] disabled:opacity-50"
            >
              {product ? es.admin.form.save : es.admin.form.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
