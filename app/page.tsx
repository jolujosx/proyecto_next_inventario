"use client";
import { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Producto {
  id: number;
  nombre: string;
  stock: number;
  precio: number;
  categoria ?: string;
  fechaIngreso: string;
}

export default function InventarioMaster() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [categoria, setCategoria] = useState("");

  useEffect(() => {
    const datos = localStorage.getItem("db_master_final");
    if (datos) setProductos(JSON.parse(datos));
  }, []);

  useEffect(() => {
    localStorage.setItem("db_master_final", JSON.stringify(productos));
  }, [productos]);

  const agregarProducto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !precio || !stock) return alert("Llena los campos");
    const nuevo: Producto = {
      id: Date.now(),
      nombre,
      precio: parseFloat(precio),
      stock: parseInt(stock),
      categoria: categoria.trim() || "General",
      fechaIngreso: new Date().toLocaleDateString(),
    };
    setProductos([nuevo, ...productos]);
    setNombre(""); setPrecio(""); setStock(""); setCategoria("");
  };

  const productosFiltrados = productos.filter((p) => {
    const matchBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase());
    const matchCat = filtroCategoria === "Todas" || p.categoria === filtroCategoria;
    return matchBusqueda && matchCat;
  });

  const categoriasUnicas = ["Todas", ...Array.from(new Set(productos.map((p) => p.categoria)))];

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(productosFiltrados);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, "Inventario.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text("REPORTE DE INVENTARIO", 14, 20);
    
      
     // ... dentro de tu función de generar PDF
      autoTable(doc, {
        startY: 25,
        head: [['Categoría', 'Producto', 'Stock', 'Precio']], // Ajusta según tus cabeceras
        body: productosFiltrados.map((p) => [
         String(p.categoria ?? ""),
         String(p.nombre ?? ""),
         String(p.stock ?? 0),
         String(p.precio ?? 0)
        ]),
      });

    doc.save("Inventario.pdf");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-center mb-6 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h1 className="text-2xl font-black text-blue-700">INVENTARIO MASTER</h1>
          <div className="flex gap-2">
            <button onClick={exportExcel} className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs">EXCEL</button>
            <button onClick={exportPDF} className="px-4 py-2 bg-rose-600 text-white rounded-xl font-bold text-xs">PDF</button>
          </div>
        </header>

        <section className="bg-white p-6 rounded-3xl shadow-sm mb-6 border border-blue-50">
          <form onSubmit={agregarProducto} className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input type="text" placeholder="Producto" value={nombre} onChange={(e)=>setNombre(e.target.value)} className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <input type="text" placeholder="Categoría" value={categoria} onChange={(e)=>setCategoria(e.target.value)} className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <input type="number" placeholder="Precio" value={precio} onChange={(e)=>setPrecio(e.target.value)} className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <input type="number" placeholder="Stock" value={stock} onChange={(e)=>setStock(e.target.value)} className="p-3 bg-slate-50 border rounded-xl outline-none" />
            <button className="bg-blue-600 text-white font-bold py-3 rounded-xl">GUARDAR</button>
          </form>
        </section>

        <div className="flex gap-2 mb-6">
          <input type="text" placeholder="🔍 Buscar..." value={busqueda} onChange={(e)=>setBusqueda(e.target.value)} className="flex-1 p-3 bg-white border border-slate-200 rounded-2xl outline-none" />
          <select value={filtroCategoria} onChange={(e)=>setFiltroCategoria(e.target.value)} className="p-3 bg-white border border-slate-200 rounded-2xl outline-none font-bold">
            {categoriasUnicas.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {productosFiltrados.map((p) => (
            <div key={p.id} className="bg-white p-4 rounded-3xl border border-slate-100 flex justify-between items-center shadow-sm hover:border-blue-200 transition-all">
              <div>
                <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-0.5 rounded uppercase">{p.categoria}</span>
                <h3 className="font-bold text-slate-800 text-lg uppercase tracking-tight">{p.nombre}</h3>
                <p className="font-black text-slate-600">${p.precio.toFixed(2)}</p>
              </div>
              <div className={`text-xs font-black px-3 py-1 rounded-full ${p.stock < 5 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                CANT: {p.stock}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
