// Clase Carrito
class Carrito {
  constructor(productos = [], moneda = "€") {
    this.moneda = moneda;
    this.catalogo = productos;
    this.articulos = {};
  }

  actualizarUnidades(sku, unidades) {
    if (unidades <= 0) {
      delete this.articulos[sku];
    } else {
      this.articulos[sku] = unidades;
    }
  }

  obtenerInformacionProducto(sku) {
    const producto = this.catalogo.find(p => p.SKU === sku);
    if (!producto) return null;
    return {
      sku: sku,
      cantidad: this.articulos[sku] || 0
    };
  }

  obtenerCarrito() {
    let total = 0;
    let productos = [];

    for (const sku in this.articulos) {
      const producto = this.catalogo.find(p => p.SKU === sku);
      if (producto) {
        const cantidad = this.articulos[sku];
        const subtotal = parseFloat(producto.price) * cantidad;
        total += subtotal;
        productos.push({
          sku: producto.SKU,
          titulo: producto.title,
          precio: producto.price,
          cantidad: cantidad,
          subtotal: subtotal.toFixed(2)
        });
      }
    }

    return {
      total: total.toFixed(2),
      currency: this.moneda,
      products: productos
    };
  }
}

// Variables globales
let carrito;

// Cargar productos desde la API JSONBlob
fetch("https://mocki.io/v1/53b228a6-aa00-4a4e-85df-a96c8187a2f7")
  .then(res => res.json())
  .then(datos => {
    carrito = new Carrito(datos.products, datos.currency);
    mostrarProductos(datos.products);
  });

// Mostrar los productos en la tabla
function mostrarProductos(productos) {
  const tabla = document.getElementById("lista-productos");
  tabla.innerHTML = "";

  productos.forEach(producto => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>
        <strong>${producto.title}</strong><br>
        REF: ${producto.SKU}
      </td>
      <td>
        <button onclick="cambiarUnidades('${producto.SKU}', -1)">-</button>
        <span id="cantidad-${producto.SKU}">0</span>
        <button onclick="cambiarUnidades('${producto.SKU}', 1)">+</button>
      </td>
      <td>${producto.price}€</td>
      <td id="subtotal-${producto.SKU}">0.00€</td>
    `;

    tabla.appendChild(fila);
  });
}

// Cambiar unidades desde botones +/-
function cambiarUnidades(sku, cambio) {
  const cantidadActual = carrito.articulos[sku] || 0;
  const nuevaCantidad = Math.max(0, cantidadActual + cambio);

  carrito.actualizarUnidades(sku, nuevaCantidad);
  document.getElementById(`cantidad-${sku}`).textContent = nuevaCantidad;

  actualizarVista();
}

// Actualizar subtotales y resumen
function actualizarVista() {
  const datosCarrito = carrito.obtenerCarrito();

  // Subtotales
  datosCarrito.products.forEach(p => {
    document.getElementById(`subtotal-${p.sku}`).textContent = p.subtotal + carrito.moneda;
  });

  // Resumen lateral
  const resumen = document.getElementById("lista-resumen");
  resumen.innerHTML = "";
  datosCarrito.products.forEach(p => {
    const linea = document.createElement("p");
    linea.textContent = `${p.cantidad} x ${p.titulo} → ${p.cantidad} x ${p.precio}${carrito.moneda}`;
    resumen.appendChild(linea);
  });

  // Total
  document.getElementById("precio-total").textContent = datosCarrito.total + carrito.moneda;
}
