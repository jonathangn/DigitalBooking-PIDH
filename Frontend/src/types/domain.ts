// Shapes returned by the Digital Booking API (field names are Spanish, as in the API).

export type RoleName = 'Administrador' | 'Usuario-registrado';

export interface Role {
  id?: number;
  nombre: RoleName | string;
}

export interface Image {
  id: number;
  titulo?: string;
  urlImg: string;
}

export interface Category {
  id: number;
  titulo: string;
  descripcion?: string;
  urlImg?: string;
}

export interface Location {
  id: number;
  ciudad: string;
  pais?: string;
}

export interface Rating {
  id?: number;
  valor: string | number;
}

export interface Feature {
  id: number;
  nombre: string;
  icono: string;
}

export interface Booking {
  id: number;
  producto: { id: number };
  usuario?: { id: number };
  fechaInicio: string;
  fechaFinal: string;
  hora: string;
  datosExtra?: string;
  vacunado?: boolean;
}

export interface Product {
  id: number;
  nombre: string;
  descripcion?: string;
  direccion?: string;
  latitud?: number;
  longitud?: number;
  categoria?: Category;
  ubicacion?: Location;
  imagenes?: Image[];
  caracteristicas?: Feature[];
  puntuaciones?: Rating[];
  reservas?: Booking[];
}

/** Claims the front end reads from the JWT payload. */
export interface SessionUser {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: Role | string;
}
