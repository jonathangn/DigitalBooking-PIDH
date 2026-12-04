import { ApiError, http } from './client';
import type { Product } from '../types/domain';

/**
 * Creates a product, then attaches its images. If an image fails the product
 * already exists, so the error is flagged with `imagesFailed` for the form.
 */
export async function createProductWithImages(
  payload: Omit<Product, 'id'>,
  images: string[] = []
): Promise<Product> {
  const product = await http.post<Product>('productos', payload);

  try {
    await Promise.all(
      images.map((urlImg) =>
        http.post('imagenes', { titulo: '', urlImg, producto: { id: product.id } })
      )
    );
  } catch (error) {
    if (error instanceof ApiError) error.imagesFailed = true;
    throw error;
  }

  return product;
}
