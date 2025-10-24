// ======================= app.js =======================

/** Utilidad: formatea a moneda MXN */
function toMXN(num) {
  return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

/** Utilidad: toma precio desde data-precio (en selects/checks) */
function getPrecioFromDataset(el) {
  // Usamos el?.value en selects o el?.checked en checkboxes
  if (el.tagName === 'SELECT') {
      const selectedOption = el.options[el.selectedIndex];
      const raw = selectedOption?.dataset?.precio;
      return raw ? Number(raw) : 0;
  }

  const raw = el?.dataset?.precio;
  return raw ? Number(raw) : 0;
}

document.addEventListener('DOMContentLoaded', () => {
  // Referencias a elementos que usaremos para el PEDIDO:
  const form = document.getElementById('formPedido');
  const btnGenerarPedido = document.getElementById('btnGenerarPedido'); // Nuevo: botón para generar el resumen
  const outNombre = document.getElementById('outNombre');
  const outLista = document.getElementById('outLista');
  const outTotal = document.getElementById('outTotal');
  const btnConfirmar = document.getElementById('btnConfirmar');
  const confirmNombre = document.getElementById('confirmNombre');

  // Toast UX (aviso corto)
  const toastEl = document.getElementById('toastAviso');
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 });
  document.getElementById('btnToast')?.addEventListener('click', () => toast.show());

  // ===================================
  // Lógica principal: Generar Resumen del Pedido
  // ===================================

  // El evento principal se ejecuta al presionar el botón de generar resumen.
  btnGenerarPedido?.addEventListener('click', (e) => {
      e.preventDefault(); // Evita el submit por defecto si el botón fuera type="submit"

      // 1) Leemos campos base
      const nombre = document.getElementById('nombreCliente').value.trim();
      const selModelo = document.getElementById('selModelo');
      const selTalla = document.getElementById('selTalla');
      const selColor = document.getElementById('selColor');
      const cantidad = Number(document.getElementById('inpCantidad').value || 0);

      // Validación mínima:
      if (!nombre || !selModelo.value || !selTalla.value || !selColor.value || cantidad < 1) {
          alert('🚨 ¡Atención! Completa el nombre, selecciona un modelo, talla, color y cantidad (mínimo 1) en el Paso 1.');
          return;
      }

      // 2) Precios base
      // NOTA: Para selects, getPrecioFromDataset necesita la lógica para obtener el data-precio de la opción seleccionada.
      const precioModelo = getPrecioFromDataset(selModelo); // precio unitario del modelo
      let total = precioModelo * cantidad;

      // 3) Extras / personalización
      const chkNombreNumero = document.getElementById('chkNombreNumero');
      const chkParcheLiga = document.getElementById('chkParcheLiga');

      const extrasSeleccionados = [];
      if (chkNombreNumero.checked) {
          // Precio del extra por unidad * cantidad de unidades
          total += getPrecioFromDataset(chkNombreNumero) * cantidad;
          extrasSeleccionados.push(`Grabado ($${getPrecioFromDataset(chkNombreNumero)})`);
      }
      if (chkParcheLiga.checked) {
          total += getPrecioFromDataset(chkParcheLiga) * cantidad;
          extrasSeleccionados.push(`Parche ($${getPrecioFromDataset(chkParcheLiga)})`);
      }

      // Campos condicionales de personalización
      const inpNombre = document.getElementById('inpNombre').value.trim();
      const inpNumero = document.getElementById('inpNumero').value.trim();

      // 4) Envío e instrucciones
      const selEnvio = document.getElementById('selEnvio');
      const costoEnvio = getPrecioFromDataset(selEnvio); // Usa la lógica ajustada en la función
      total += costoEnvio;

      const txtInstr = document.getElementById('txtInstrucciones').value.trim();

      // 5) Pintamos resumen
      outNombre.textContent = nombre;

      // Lista HTML del pedido
      outLista.innerHTML = `
          <li class="small"><strong>Producto:</strong> ${selModelo.value} (Talla ${selTalla.value}, ${selColor.value})</li>
          <li class="small"><strong>Cantidad:</strong> ${cantidad} uni. × ${toMXN(precioModelo)} c/u</li>
          <li class="small"><strong>Extras:</strong> ${extrasSeleccionados.length ? extrasSeleccionados.join(', ') : 'Ninguno'}</li>
          ${inpNombre || inpNumero ? `<li class="small"><strong>Personalización:</strong> ${inpNombre ? 'Nombre: ' + inpNombre : ''} ${inpNumero ? ' | Número: ' + inpNumero : ''}</li>` : ''}
          <li class="small"><strong>Envío (${selEnvio.value}):</strong> ${toMXN(costoEnvio)}</li>
          ${txtInstr ? `<li class="small"><strong>Instrucciones:</strong> ${txtInstr}</li>` : ''}
      `;

      outTotal.textContent = toMXN(total);

      // Habilitamos confirmar y pasamos nombre al modal
      btnConfirmar.disabled = false;
      confirmNombre.textContent = nombre;
  });

  // Reset: limpiar también el resumen
  form?.addEventListener('reset', () => {
      setTimeout(() => {
          outNombre.textContent = '—';
          outLista.innerHTML = '<li class="text-muted">Aún no has generado tu pedido.</li>';
          outTotal.textContent = '$0';
          btnConfirmar.disabled = true;
      }, 0);
  });


  // ===================================
  // Actividades DOM Adicionales (Banner, Testimonios, WhatsApp)
  // ===================================

  // -------- Actividad 1: Banner con getElementById --------
  const banner = document.getElementById('banner');
  const btnPromo = document.getElementById('btnPromo');

  btnPromo?.addEventListener('click', () => {
      // Limpio clases de fondo (bg-*) y texto (text-*)
      banner.classList.remove('bg-dark', 'bg-warning', 'text-white', 'text-dark');

      // Alterno a un nuevo estilo (Ej: Fondo Blanco y Texto Dorado)
      if (banner.dataset.estado !== 'alt') {
          banner.classList.add('bg-warning', 'text-dark'); // Uso la clase warning para el contraste Dorado/Negro
          banner.querySelector('h2').textContent = '💸 Oferta Flash';
          banner.querySelector('p').textContent = '20% extra en modelos Portofino por 24 horas.';
          banner.dataset.estado = 'alt';
      } else {
          // Vuelve al estado inicial oscuro
          banner.classList.add('bg-dark', 'text-white');
          banner.querySelector('h2').textContent = '💎 Promo Exclusiva';
          banner.querySelector('p').textContent = 'Envío gratis en compras mayores a $2,499';
          banner.dataset.estado = 'default';
      }
  });

  // -------- Actividad 2: Testimonios (Completando la lógica faltante) --------
  // 2.1 Resaltar VIP con un borde Dorado (ya manejado en CSS con .testimonio-vip)
  // Buscamos todos los elementos con la clase 'testimonio'
  const testimonios = document.getElementsByClassName('testimonio');

  for (let i = 0; i < testimonios.length; i++) {
      const testimonio = testimonios[i];
      // 2.2 Reemplazar una palabra con un enlace o resalte usando querySelector
      const parrafo = testimonio.querySelector('p');
      if (parrafo && parrafo.textContent.includes('estilo')) {
          parrafo.innerHTML = parrafo.innerHTML.replace('estilo', '<strong class="text-warning">estilo</strong>');
      }
  }


  // -------- Actividad 3: Botón flotante de WhatsApp (WhatsApp Float) --------
  // Lo hacemos visible después de 2 segundos para no molestar al usuario inmediatamente
  const whatsappBtn = document.querySelector('.whatsapp-float');
  if (whatsappBtn) {
      setTimeout(() => {
          whatsappBtn.classList.add('show');
      }, 2000); // Aparece después de 2 segundos
  }

});
// ===================== /app.js ======================