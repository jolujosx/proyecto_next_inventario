// molde para crear productos 

export interface Producto {
  id: number;
  nombre: string;
  stock: number;
  precio: number;
  categoria?: string; // El '?' significa que es opcional (buena práctica de ingeniería)
  fechaIngreso: string;
}
