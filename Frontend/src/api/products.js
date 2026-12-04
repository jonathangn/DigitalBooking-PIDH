import { http } from './client';

export async function createProductWithImages(payload, images) {
  const product = await http.post('productos', payload);

  try {
    await Promise.all(
      (images || []).map((urlImg) =>
        http.post('imagenes', { titulo: '', urlImg, producto: { id: product.id } })
      )
    );
  } catch (error) {
    error.imagesFailed = true;
    throw error;
  }

  return product;
}
