'use strict';

const MAX_COMPARAR = 3;
const CLAVE = 'autocompara:comparar';

const ALIAS_TIPO = { urbano: 'utilitario' };

const COCHES = {
  'dacia-sandero': {
    marca: 'Dacia',
    modelo: 'Sandero',
    tipo: 'Utilitario',
    combustible: 'Gasolina',
    potencia: 90,
    consumo: '≈ 5,6 l/100 km',
    maletero: '328 L',
    plazas: 5,
    precio: 12500,
  },
  'volkswagen-golf': {
    marca: 'Volkswagen',
    modelo: 'Golf',
    tipo: 'Compacto',
    combustible: 'Gasolina',
    potencia: 150,
    consumo: '≈ 5,5 l/100 km',
    maletero: '380 L',
    plazas: 5,
    precio: 28000,
  },
  'toyota-corolla': {
    marca: 'Toyota',
    modelo: 'Corolla',
    tipo: 'Compacto',
    combustible: 'Híbrido',
    potencia: 140,
    consumo: '≈ 4,5 l/100 km',
    maletero: '361 L',
    plazas: 5,
    precio: 27500,
  },
  'volkswagen-id3': {
    marca: 'Volkswagen',
    modelo: 'ID.3',
    tipo: 'Compacto',
    combustible: 'Eléctrico',
    potencia: 204,
    consumo: '≈ 430 km de autonomía',
    maletero: '385 L',
    plazas: 5,
    precio: 36000,
  },
  'ford-mustang': {
    marca: 'Ford',
    modelo: 'Mustang',
    tipo: 'Deportivo',
    combustible: 'Gasolina',
    potencia: 450,
    consumo: '≈ 12 l/100 km',
    maletero: '380 L',
    plazas: 4,
    precio: 62000,
  },
  'toyota-rav4': {
    marca: 'Toyota',
    modelo: 'RAV4',
    tipo: 'SUV',
    combustible: 'Híbrido',
    potencia: 222,
    consumo: '≈ 5,8 l/100 km',
    maletero: '580 L',
    plazas: 5,
    precio: 40000,
  },
  'ford-ranger': {
    marca: 'Ford',
    modelo: 'Ranger',
    tipo: 'Pick-up',
    combustible: 'Diésel',
    potencia: 170,
    consumo: '≈ 8 l/100 km',
    maletero: 'Caja de carga',
    plazas: 5,
    precio: 38000,
  },
  'mercedes-clase-c': {
    marca: 'Mercedes-Benz',
    modelo: 'Clase C',
    tipo: 'Berlina',
    combustible: 'Gasolina',
    potencia: 204,
    consumo: '≈ 7 l/100 km',
    maletero: '455 L',
    plazas: 5,
    precio: 52000,
  },
};

const euros = (n) => n.toLocaleString('es-ES') + ' €';

const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

function aviso(texto) {
  let el = document.getElementById('aviso');
  if (!el) {
    el = document.createElement('div');
    el.id = 'aviso';
    el.setAttribute('role', 'status');
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      background: '#1b2433',
      color: '#fff',
      padding: '10px 18px',
      borderRadius: '8px',
      boxShadow: '0 6px 18px rgba(16, 24, 40, 0.25)',
      zIndex: '50',
      maxWidth: '90%',
      textAlign: 'center',
    });
    document.body.appendChild(el);
  }
  el.textContent = texto;
  el.style.display = 'block';
  clearTimeout(el._temporizador);
  el._temporizador = setTimeout(() => {
    el.style.display = 'none';
  }, 2800);
}

function leerSeleccion() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    if (!Array.isArray(datos)) return [];
    return datos.filter((slug) => COCHES[slug]).slice(0, MAX_COMPARAR);
  } catch (error) {
    return [];
  }
}

function guardarSeleccion(seleccion) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(seleccion));
  } catch (error) {}
}

function alternarCoche(slug) {
  const seleccion = leerSeleccion();
  const posicion = seleccion.indexOf(slug);

  if (posicion >= 0) {
    seleccion.splice(posicion, 1);
  } else if (seleccion.length >= MAX_COMPARAR) {
    aviso(`Solo puedes comparar hasta ${MAX_COMPARAR} coches. Quita alguno primero.`);
  } else {
    seleccion.push(slug);
  }

  guardarSeleccion(seleccion);
  actualizarUI();
}

function actualizarUI() {
  const seleccion = leerSeleccion();

  const contador = document.getElementById('contador');
  if (contador) contador.textContent = seleccion.length;

  document.querySelectorAll('input[name="comparar"]').forEach((casilla) => {
    casilla.checked = seleccion.includes(casilla.value);
  });

  document.querySelectorAll('.ficha .caja-precio .boton').forEach((boton) => {
    const slug = boton.closest('.ficha').dataset.slug;
    boton.textContent = seleccion.includes(slug) ? 'Quitar del comparador' : 'Añadir al comparador';
  });

  pintarComparador(seleccion);
}

const FILAS = [
  { etiqueta: 'Tipo', valor: (c) => c.tipo },
  { etiqueta: 'Combustible', valor: (c) => c.combustible },
  { etiqueta: 'Potencia', valor: (c) => c.potencia + ' CV', num: (c) => c.potencia, mejor: 'max' },
  { etiqueta: 'Consumo / autonomía', valor: (c) => c.consumo },
  {
    etiqueta: 'Maletero',
    valor: (c) => c.maletero,
    num: (c) => parseInt(c.maletero, 10),
    mejor: 'max',
  },
  { etiqueta: 'Plazas', valor: (c) => c.plazas, num: (c) => c.plazas, mejor: 'max' },
  { etiqueta: 'Precio desde', valor: (c) => euros(c.precio), num: (c) => c.precio, mejor: 'min' },
];

function pintarComparador(seleccion) {
  const contenedor = document.querySelector('.tabla-scroll');
  if (!contenedor) return;

  const intro = document.querySelector('main .resultados');

  if (seleccion.length === 0) {
    contenedor.innerHTML = '';
    if (intro) {
      intro.textContent =
        'Todavía no has elegido ningún coche. Marca "Comparar" en el catálogo para verlos aquí.';
    }
    return;
  }

  if (intro) {
    intro.textContent =
      seleccion.length === 1
        ? 'Añade al menos un coche más para poder compararlos. Verde = mejor valor de la fila.'
        : `Comparando ${seleccion.length} coches. Verde = mejor valor de la fila.`;
  }

  const coches = seleccion.map((slug) => ({ slug, ...COCHES[slug] }));

  const cabecera = coches
    .map(
      (c) => `
        <th scope="col">
          <div class="mini" role="img" aria-label="${c.marca} ${c.modelo}"
               style="--img: url('img/${c.slug}.jpg')"></div>
          ${c.marca} ${c.modelo}<br />
          <button class="quitar" type="button" data-slug="${c.slug}">Quitar</button>
        </th>`,
    )
    .join('');

  const cuerpo = FILAS.map((fila) => {
    let mejorValor = null;

    if (fila.num && coches.length > 1) {
      const numeros = coches.map(fila.num).filter(Number.isFinite);
      const todosIguales = numeros.every((n) => n === numeros[0]);
      if (numeros.length > 0 && !todosIguales) {
        mejorValor = fila.mejor === 'min' ? Math.min(...numeros) : Math.max(...numeros);
      }
    }

    const celdas = coches
      .map((c) => {
        const esMejor = mejorValor !== null && fila.num(c) === mejorValor;
        return `<td${esMejor ? ' class="mejor"' : ''}>${fila.valor(c)}</td>`;
      })
      .join('');

    return `<tr><th scope="row">${fila.etiqueta}</th>${celdas}</tr>`;
  }).join('');

  contenedor.innerHTML = `
    <table class="comparativa">
      <thead><tr><th></th>${cabecera}</tr></thead>
      <tbody>${cuerpo}</tbody>
    </table>`;
}

function iniciarCatalogo() {
  const rejilla = document.querySelector('.catalogo .rejilla');
  const formulario = document.querySelector('.filtros form');
  if (!rejilla || !formulario) return;

  const tarjetas = Array.from(rejilla.querySelectorAll('.tarjeta'));
  tarjetas.forEach((tarjeta, i) => {
    tarjeta.dataset.orden = i;
  });

  const rango = formulario.querySelector('input[name="precio"]');
  const buscador = document.querySelector('.cabecera input[type="search"]');
  const contadorResultados = document.querySelector('.resultados');

  const leyendaPrecio = rango.closest('fieldset').querySelector('legend');
  const valorPrecio = document.createElement('span');
  valorPrecio.style.fontWeight = 'normal';
  valorPrecio.style.marginLeft = '6px';
  leyendaPrecio.appendChild(valorPrecio);

  const mensajeVacio = document.createElement('p');
  mensajeVacio.className = 'resultados';
  mensajeVacio.textContent = 'No hay coches que cumplan esos filtros. Prueba a quitar alguno.';
  mensajeVacio.hidden = true;
  rejilla.after(mensajeVacio);

  const marcados = (nombre) =>
    Array.from(formulario.querySelectorAll(`input[name="${nombre}"]:checked`)).map(
      (casilla) => casilla.value,
    );

  const params = new URLSearchParams(window.location.search);
  const tipoUrl = params.get('tipo');
  const combustibleUrl = params.get('combustible');
  const consulta = params.get('q');

  if (tipoUrl) {
    formulario.querySelectorAll('input[name="tipo"]').forEach((casilla) => {
      if ((ALIAS_TIPO[casilla.value] || casilla.value) === tipoUrl) casilla.checked = true;
    });
  }
  if (combustibleUrl) {
    formulario.querySelectorAll('input[name="combustible"]').forEach((casilla) => {
      if (casilla.value === combustibleUrl) casilla.checked = true;
    });
  }
  if (consulta && buscador) buscador.value = consulta;

  function aplicarFiltros() {
    const tipos = marcados('tipo').map((v) => ALIAS_TIPO[v] || v);
    const combustibles = marcados('combustible');
    const precioMax = Number(rango.value);
    const orden = formulario.querySelector('select[name="orden"]').value;
    const texto = buscador ? normalizar(buscador.value) : '';

    valorPrecio.textContent = '· hasta ' + euros(precioMax);

    const criterios = {
      'precio-asc': (a, b) => COCHES[a.dataset.slug].precio - COCHES[b.dataset.slug].precio,
      'precio-desc': (a, b) => COCHES[b.dataset.slug].precio - COCHES[a.dataset.slug].precio,
      'potencia-desc': (a, b) => COCHES[b.dataset.slug].potencia - COCHES[a.dataset.slug].potencia,
      relevancia: (a, b) => Number(a.dataset.orden) - Number(b.dataset.orden),
    };

    let visibles = 0;

    tarjetas
      .slice()
      .sort(criterios[orden] || criterios.relevancia)
      .forEach((tarjeta) => {
        const coche = COCHES[tarjeta.dataset.slug];
        const cumple =
          (tipos.length === 0 || tipos.includes(tarjeta.dataset.tipo)) &&
          (combustibles.length === 0 || combustibles.includes(tarjeta.dataset.combustible)) &&
          coche.precio <= precioMax &&
          (texto === '' || normalizar(`${coche.marca} ${coche.modelo}`).includes(texto));

        tarjeta.style.display = cumple ? '' : 'none';
        if (cumple) visibles++;
        rejilla.appendChild(tarjeta); /* reordena el DOM */
      });

    contadorResultados.textContent = `${visibles} ${
      visibles === 1 ? 'coche' : 'coches'
    } · Marca los que quieras comparar`;
    mensajeVacio.hidden = visibles !== 0;
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    aplicarFiltros();
  });
  formulario.addEventListener('change', aplicarFiltros);
  formulario.addEventListener('input', aplicarFiltros);

  aplicarFiltros();
}

function iniciarCategorias() {
  document.querySelectorAll('.categoria-caja').forEach((enlace) => {
    const params = new URLSearchParams();
    if (enlace.dataset.tipo) params.set('tipo', enlace.dataset.tipo);
    if (enlace.dataset.combustible) params.set('combustible', enlace.dataset.combustible);
    if ([...params].length > 0) enlace.href = 'catalogo.html?' + params.toString();
  });
}

function iniciarFicha() {
  const fichas = document.querySelectorAll('.ficha');
  if (fichas.length === 0) return;

  function actualizarTitulo() {
    const slug = window.location.hash.slice(1) || fichas[0].dataset.slug;
    const coche = COCHES[slug];
    if (coche) document.title = `${coche.marca} ${coche.modelo} | AutoCompara`;
  }

  window.addEventListener('hashchange', actualizarTitulo);
  actualizarTitulo();
}

function mostrarMensaje(formulario, texto) {
  let mensaje = formulario.querySelector('.mensaje-form');
  if (!mensaje) {
    mensaje = document.createElement('p');
    mensaje.className = 'mensaje-form';
    mensaje.setAttribute('role', 'status');
    mensaje.style.marginTop = '10px';
    mensaje.style.color = '#0f8a5f';
    formulario.appendChild(mensaje);
  }
  mensaje.textContent = texto;
}

function iniciarFormularios() {
  document.querySelectorAll('form[action="#"]').forEach((formulario) => {
    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();

      if (formulario.classList.contains('newsletter')) {
        mostrarMensaje(formulario, '¡Gracias! Te has suscrito (simulado).');
      } else if (formulario.classList.contains('formulario')) {
        const titulo = formulario.querySelector('h2').textContent.trim();
        mostrarMensaje(
          formulario,
          titulo === 'Entrar'
            ? 'Sesión iniciada (simulado, aún no hay servidor).'
            : 'Cuenta creada (simulado, aún no hay servidor).',
        );
      }
      formulario.reset();
    });
  });
}

document.addEventListener('change', (evento) => {
  const casilla = evento.target.closest('input[name="comparar"]');
  if (casilla) alternarCoche(casilla.value);
});

document.addEventListener('click', (evento) => {
  const botonFicha = evento.target.closest('.ficha .caja-precio .boton');
  if (botonFicha) {
    alternarCoche(botonFicha.closest('.ficha').dataset.slug);
    return;
  }

  const botonQuitar = evento.target.closest('.quitar');
  if (botonQuitar && botonQuitar.dataset.slug) {
    alternarCoche(botonQuitar.dataset.slug);
  }
});

window.addEventListener('storage', (evento) => {
  if (evento.key === CLAVE) actualizarUI();
});

document.addEventListener('DOMContentLoaded', () => {
  iniciarCategorias();
  iniciarCatalogo();
  iniciarFicha();
  iniciarFormularios();
  actualizarUI();
});
