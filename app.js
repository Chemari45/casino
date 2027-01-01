'use strict';
const VERSION = 3;
const $ = id => document.getElementById(id);

/* ================= BLACKJACK: estrategia básica =================
   Cartas como valores: 2-10, 11 = as. Figuras valen 10. */
function bjTotal(cartas) {
  let total = cartas.reduce((s, c) => s + c, 0);
  let ases = cartas.filter(c => c === 11).length;
  while (total > 21 && ases > 0) { total -= 10; ases--; }
  return { total, suave: ases > 0 };
}
const BJ_NOMBRE = { pide: 'PIDE', plantate: 'PLÁNTATE', dobla: 'DOBLA', divide: 'DIVIDE' };

function bjEstrategia(cartas, casa) {
  // casa: 2-10, 11 = as. Devuelve {accion, porque}
  const { total, suave } = bjTotal(cartas);
  const puedeDoblar = cartas.length === 2;
  const d = casa; // carta visible de la casa
  const casaFloja = d >= 2 && d <= 6; // la casa tiene muchas papeletas de pasarse
  const nombreCasa = d === 11 ? 'un as' : 'un ' + d;
  let accion, porque;

  if (cartas.length === 2 && cartas[0] === cartas[1]) {
    const p = cartas[0];
    if (p === 11) { accion = 'divide'; porque = 'Pareja de ases: siempre se divide. Dos manos empezando con as valen oro.'; }
    else if (p === 8) { accion = 'divide'; porque = 'Pareja de ochos: siempre se divide. Un 16 es la peor mano; dos ochos por separado son mucho mejores.'; }
    else if (p === 10) { accion = 'plantate'; porque = 'Tienes 20, una mano buenísima. Nunca dividas dieces.'; }
    else if (p === 5) { accion = d <= 9 ? 'dobla' : 'pide'; porque = 'Pareja de cincos no se divide nunca: es un 10, y con 10 se ' + (d <= 9 ? 'dobla contra ' + nombreCasa + '.' : 'pide contra ' + nombreCasa + '.'); }
    else if (p === 9) {
      if (d === 7 || d >= 10) { accion = 'plantate'; porque = 'Con 18 contra ' + nombreCasa + ' te plantas: ya llevas una mano fuerte.'; }
      else { accion = 'divide'; porque = 'Pareja de nueves contra ' + nombreCasa + ': se divide, la casa va floja.'; }
    }
    else if (p === 7) {
      if (d <= 7) { accion = 'divide'; porque = 'Pareja de sietes contra ' + nombreCasa + ': se divide.'; }
      else { accion = 'pide'; porque = '14 contra ' + nombreCasa + ': la casa va fuerte, tienes que pedir aunque te puedas pasar.'; }
    }
    else if (p === 6) {
      if (d <= 6) { accion = 'divide'; porque = 'Pareja de seises contra ' + nombreCasa + ': se divide, la casa puede pasarse.'; }
      else { accion = 'pide'; porque = '12 contra ' + nombreCasa + ': pide, la casa va fuerte.'; }
    }
    else if (p === 4) {
      if (d === 5 || d === 6) { accion = 'divide'; porque = 'Pareja de cuatros solo se divide contra 5 o 6, y la casa enseña ' + nombreCasa + '.'; }
      else { accion = 'pide'; porque = '8 contra ' + nombreCasa + ': pide, no puedes pasarte.'; }
    }
    else { // 2,2 y 3,3
      if (d <= 7) { accion = 'divide'; porque = 'Pareja de ' + p + 's contra ' + nombreCasa + ': se divide.'; }
      else { accion = 'pide'; porque = 'Con ' + total + ' contra ' + nombreCasa + ' pide: no te puedes pasar.'; }
    }
  } else if (suave) {
    // Mano suave: as + otra. total = 13..21
    if (total >= 19) { accion = 'plantate'; porque = 'Con ' + total + ' suave ya llevas una mano muy buena. Plántate.'; }
    else if (total === 18) {
      if (d >= 3 && d <= 6) { accion = 'dobla'; porque = '18 suave contra ' + nombreCasa + ': dobla, la casa va floja y tú no te puedes pasar pidiendo.'; }
      else if (d === 2 || d === 7 || d === 8) { accion = 'plantate'; porque = '18 suave contra ' + nombreCasa + ': plántate, ya es buena mano.'; }
      else { accion = 'pide'; porque = '18 suave contra ' + nombreCasa + ': la casa va muy fuerte, pide. No te puedes pasar porque el as baja a 1.'; }
    } else {
      const desde = total === 17 ? 3 : total >= 15 ? 4 : 5; // A6 dobla desde 3, A4/A5 desde 4, A2/A3 desde 5
      if (d >= desde && d <= 6) { accion = 'dobla'; porque = total + ' suave contra ' + nombreCasa + ': dobla. La casa va floja y tu mano solo puede mejorar.'; }
      else { accion = 'pide'; porque = total + ' suave contra ' + nombreCasa + ': pide, no te puedes pasar.'; }
    }
  } else {
    if (total >= 17) { accion = 'plantate'; porque = 'Con ' + total + ' te plantas siempre: pedir es pasarse casi seguro.'; }
    else if (total >= 13) {
      if (casaFloja) { accion = 'plantate'; porque = total + ' contra ' + nombreCasa + ': plántate y deja que la casa se pase ella sola.'; }
      else { accion = 'pide'; porque = total + ' contra ' + nombreCasa + ': la casa va fuerte y plantado pierdes casi seguro. Pide aunque te puedas pasar.'; }
    }
    else if (total === 12) {
      if (d >= 4 && d <= 6) { accion = 'plantate'; porque = '12 contra ' + nombreCasa + ': plántate, la casa tiene muchas papeletas de pasarse.'; }
      else { accion = 'pide'; porque = '12 contra ' + nombreCasa + ': pide. Solo te pasas si sale un 10.'; }
    }
    else if (total === 11) { accion = 'dobla'; porque = '11 es la mejor mano para doblar: cualquier figura te da 21. Dobla contra ' + nombreCasa + '.'; }
    else if (total === 10) {
      if (d <= 9) { accion = 'dobla'; porque = '10 contra ' + nombreCasa + ': dobla, vas por delante.'; }
      else { accion = 'pide'; porque = '10 contra ' + nombreCasa + ': pide, la casa va demasiado fuerte para doblar.'; }
    }
    else if (total === 9) {
      if (d >= 3 && d <= 6) { accion = 'dobla'; porque = '9 contra ' + nombreCasa + ': dobla, la casa va floja.'; }
      else { accion = 'pide'; porque = '9 contra ' + nombreCasa + ': pide, no te puedes pasar.'; }
    }
    else { accion = 'pide'; porque = 'Con ' + total + ' pide: es imposible pasarse.'; }
  }

  if (accion === 'dobla' && !puedeDoblar) {
    // Ya pediste carta: no se puede doblar. Equivale a pedir (o plantarse con 18 suave).
    if (suave && total === 18) { accion = 'plantate'; porque += ' Como ya no puedes doblar, te plantas.'; }
    else { accion = 'pide'; porque += ' Como ya no puedes doblar, pide.'; }
  }
  return { accion, porque, total, suave };
}

/* ================= PÓKER: evaluador y probabilidades =================
   Carta: {r: 2..14, s: 0..3} */
const PALOS = ['♠', '♥', '♦', '♣'];
const RANGO_TXT = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const rangoTxt = r => RANGO_TXT[r] || String(r);
const MANOS = ['carta alta', 'pareja', 'doble pareja', 'trío', 'escalera', 'color', 'full', 'póker', 'escalera de color'];

function evaluar7(cartas) {
  const rangos = cartas.map(c => c.r).sort((a, b) => b - a);
  // Color
  let paloColor = -1;
  for (let s = 0; s < 4; s++) if (cartas.filter(c => c.s === s).length >= 5) paloColor = s;
  const rangosColor = paloColor >= 0 ? cartas.filter(c => c.s === paloColor).map(c => c.r).sort((a, b) => b - a) : [];
  const altoEscalera = lista => {
    const set = new Set(lista);
    if (set.has(14)) set.add(1);
    for (let alto = 14; alto >= 5; alto--) {
      let ok = true;
      for (let i = 0; i < 5; i++) if (!set.has(alto - i)) { ok = false; break; }
      if (ok) return alto;
    }
    return 0;
  };
  const puntuar = (categoria, desempate) => {
    let p = categoria;
    for (let i = 0; i < 5; i++) p = p * 15 + (desempate[i] || 0);
    return p;
  };
  if (paloColor >= 0) {
    const alto = altoEscalera(rangosColor);
    if (alto) return puntuar(8, [alto]);
  }
  const cuenta = {};
  rangos.forEach(r => cuenta[r] = (cuenta[r] || 0) + 1);
  const grupos = Object.entries(cuenta)
    .map(([r, n]) => ({ r: +r, n }))
    .sort((a, b) => b.n - a.n || b.r - a.r);
  const kickers = excluir => rangos.filter(r => !excluir.includes(r));
  if (grupos[0].n === 4) return puntuar(7, [grupos[0].r, ...kickers([grupos[0].r])]);
  if (grupos[0].n === 3 && grupos[1] && grupos[1].n >= 2) return puntuar(6, [grupos[0].r, grupos[1].r]);
  if (paloColor >= 0) return puntuar(5, rangosColor.slice(0, 5));
  const alto = altoEscalera(rangos);
  if (alto) return puntuar(4, [alto]);
  if (grupos[0].n === 3) return puntuar(3, [grupos[0].r, ...kickers([grupos[0].r])]);
  const parejas = grupos.filter(g => g.n === 2).map(g => g.r).sort((a, b) => b - a);
  if (parejas.length >= 2) return puntuar(2, [parejas[0], parejas[1], ...kickers([parejas[0], parejas[1]])]);
  if (parejas.length === 1) return puntuar(1, [parejas[0], ...kickers([parejas[0]])]);
  return puntuar(0, rangos.slice(0, 5));
}
const categoriaDe = puntos => Math.floor(puntos / Math.pow(15, 5));

function barajaSin(usadas) {
  const fuera = new Set(usadas.map(c => c.r * 4 + c.s));
  const mazo = [];
  for (let r = 2; r <= 14; r++) for (let s = 0; s < 4; s++)
    if (!fuera.has(r * 4 + s)) mazo.push({ r, s });
  return mazo;
}
// Probabilidad de ganar (empate = medio) contra `rivales` manos al azar,
// completando la mesa al azar. Monte Carlo.
function pkProbabilidad(mias, mesa, rivales, simulaciones) {
  const mazo = barajaSin([...mias, ...mesa]);
  const faltanMesa = 5 - mesa.length;
  const necesarias = faltanMesa + rivales * 2;
  let puntos = 0;
  for (let i = 0; i < simulaciones; i++) {
    // Muestra sin reemplazo (Fisher-Yates parcial)
    const copia = mazo.slice();
    for (let j = 0; j < necesarias; j++) {
      const k = j + Math.floor(Math.random() * (copia.length - j));
      [copia[j], copia[k]] = [copia[k], copia[j]];
    }
    const mesaFinal = mesa.concat(copia.slice(0, faltanMesa));
    const miPuntos = evaluar7(mias.concat(mesaFinal));
    let mejorRival = -1;
    for (let r = 0; r < rivales; r++) {
      const mano = copia.slice(faltanMesa + r * 2, faltanMesa + r * 2 + 2);
      mejorRival = Math.max(mejorRival, evaluar7(mano.concat(mesaFinal)));
    }
    if (miPuntos > mejorRival) puntos += 1;
    else if (miPuntos === mejorRival) puntos += 0.5;
  }
  return puntos / simulaciones;
}
function pkConsejo(prob, bote, igualar) {
  const pct = Math.round(prob * 100);
  if (igualar > 0) {
    const necesario = igualar / (bote + igualar);
    const necPct = Math.round(necesario * 100);
    if (prob >= 0.72 && prob > necesario + 0.25)
      return { orden: 'APUESTA', porque: `Vas muy por delante: ganarías unas ${pct} de cada 100 veces. Igualar cuesta ${igualar} € y solo necesitas ganar ${necPct} de cada 100 para que salga a cuenta. Con esta mano, sube la apuesta.` };
    if (prob >= necesario)
      return { orden: 'IGUALA', porque: `Ganarías unas ${pct} de cada 100 veces, y para que igualar ${igualar} € salga a cuenta solo necesitas ganar ${necPct} de cada 100. Las cuentas salen: iguala.` };
    return { orden: 'RETÍRATE', porque: `Ganarías solo unas ${pct} de cada 100 veces, y necesitarías ganar ${necPct} de cada 100 para que igualar ${igualar} € saliera a cuenta. No salen las cuentas: retírate y guarda tu dinero.` };
  }
  if (prob >= 0.55)
    return { orden: 'APUESTA', porque: `Nadie ha apostado y vas por delante: ganarías unas ${pct} de cada 100 veces. Apuesta para cobrar tu mano.` };
  return { orden: 'PASA', porque: `Nadie ha apostado y tu mano es floja: ganarías solo unas ${pct} de cada 100 veces. Pasa sin meter dinero y mira la siguiente carta gratis.` };
}

/* ================= Interfaz ================= */
if (typeof document !== 'undefined') {
  // Marcadores de entrenamiento guardados y sincronizables
  const leerMarcadores = () => { try { return JSON.parse(localStorage.getItem('casino_marcadores')) || {}; } catch(e) { return {}; } };
  const guardarMarcadores = () => {
    localStorage.setItem('casino_marcadores', JSON.stringify({pkAciertos, pkJugadas, bjAciertos, bjJugadas}));
    if (window.SyncApp) SyncApp.changed();
  };
  const pintarMarcadores = () => {
    $('pk-marcador').textContent = `Aciertos: ${pkAciertos} de ${pkJugadas}`;
    $('bj-marcador').textContent = `Aciertos: ${bjAciertos} de ${bjJugadas}`;
  };
  window.__casinoRefresh = () => {
    const m = leerMarcadores();
    pkAciertos = m.pkAciertos|0; pkJugadas = m.pkJugadas|0;
    bjAciertos = m.bjAciertos|0; bjJugadas = m.bjJugadas|0;
    pintarMarcadores();
  };
  // Pestañas principales
  const mostrar = juego => {
    $('sec-poker').hidden = juego !== 'poker';
    $('sec-blackjack').hidden = juego !== 'blackjack';
    $('tab-poker').classList.toggle('on', juego === 'poker');
    $('tab-blackjack').classList.toggle('on', juego === 'blackjack');
  };
  $('tab-poker').onclick = () => mostrar('poker');
  $('tab-blackjack').onclick = () => mostrar('blackjack');
  const sub = (prefijo, cual) => {
    $(prefijo + '-entrenar').hidden = cual !== 'entrenar';
    $(prefijo + '-jugando').hidden = cual !== 'jugando';
    $(prefijo + '-tab-entrenar').classList.toggle('on', cual === 'entrenar');
    $(prefijo + '-tab-jugando').classList.toggle('on', cual === 'jugando');
  };
  $('pk-tab-entrenar').onclick = () => sub('pk', 'entrenar');
  $('pk-tab-jugando').onclick = () => sub('pk', 'jugando');
  $('bj-tab-entrenar').onclick = () => sub('bj', 'entrenar');
  $('bj-tab-jugando').onclick = () => sub('bj', 'jugando');

  const cartaHTML = c => c
    ? `<div class="carta${c.s === 1 || c.s === 2 ? ' roja' : ''}">${rangoTxt(c.r)}<small>${PALOS[c.s]}</small></div>`
    : '<div class="carta vacia">?</div>';
  const mesaHTML = (mias, mesa) => `
    <div class="mesa">
      <div class="quien">Mesa</div>
      <div class="cartas">${[0,1,2,3,4].map(i => cartaHTML(mesa[i])).join('')}</div>
      <div class="quien">Tus cartas</div>
      <div class="cartas">${mias.map(cartaHTML).join('')}</div>
    </div>`;
  const respuestaHTML = (orden, porque) =>
    `<div class="respuesta-grande"><div class="orden">${orden}</div><div class="porque">${porque}</div></div>`;

  /* ---------- Blackjack: entrenar ---------- */
  const bjCartaAzar = () => {
    const r = 2 + Math.floor(Math.random() * 13); // 2..14
    return r === 14 ? 11 : Math.min(r, 10);
  };
  const bjCartaVista = v => `<div class="carta">${v === 11 ? 'A' : v}</div>`;
  let bjMano = null, bjAciertos = leerMarcadores().bjAciertos|0, bjJugadas = leerMarcadores().bjJugadas|0, bjRespondido = false;
  function bjNuevaMano() {
    bjMano = { mias: [bjCartaAzar(), bjCartaAzar()], casa: bjCartaAzar() };
    bjRespondido = false;
    $('bj-t-resultado').innerHTML = '';
    $('bj-t-siguiente').hidden = true;
    const { total, suave } = bjTotal(bjMano.mias);
    $('bj-t-mesa').innerHTML = `
      <div class="mesa">
        <div class="quien">Casa enseña</div>
        <div class="cartas">${bjCartaVista(bjMano.casa)}<div class="carta vacia">?</div></div>
        <div class="quien">Tú</div>
        <div class="cartas">${bjMano.mias.map(bjCartaVista).join('')}</div>
        <div class="total">Llevas ${total}${suave ? ' (suave, el as vale 11)' : ''}</div>
      </div>`;
    document.querySelectorAll('[data-bj]').forEach(b => {
      b.disabled = b.dataset.bj === 'divide' && bjMano.mias[0] !== bjMano.mias[1];
    });
  }
  document.querySelectorAll('[data-bj]').forEach(b => b.onclick = () => {
    if (bjRespondido) return;
    bjRespondido = true;
    const correcta = bjEstrategia(bjMano.mias, bjMano.casa);
    const acierto = b.dataset.bj === correcta.accion;
    bjJugadas++; if (acierto) bjAciertos++;
    guardarMarcadores(); pintarMarcadores();
    $('bj-t-resultado').innerHTML = `<div class="resultado ${acierto ? 'bien' : 'mal'}">
      ${acierto ? '✅ <strong>¡Bien!</strong>' : `❌ <strong>No.</strong> Lo correcto era <strong>${BJ_NOMBRE[correcta.accion]}</strong>.`}
      <br>${correcta.porque}</div>`;
    $('bj-t-siguiente').hidden = false;
  });
  $('bj-t-siguiente').onclick = bjNuevaMano;
  bjNuevaMano();

  /* ---------- Blackjack: jugando ---------- */
  let bjMias = [], bjCasa = null;
  const bjValores = [2,3,4,5,6,7,8,9,10,'J','Q','K','A'];
  const bjValor = v => v === 'A' ? 11 : (typeof v === 'number' ? v : 10);
  bjValores.forEach(v => {
    const b = document.createElement('button');
    b.textContent = v;
    b.onclick = () => { if (bjMias.length < 8) { bjMias.push(bjValor(v)); bjPintarJugando(); } };
    $('bj-j-tuyas').appendChild(b);
    const c = document.createElement('button');
    c.textContent = v; c.dataset.valor = bjValor(v);
    c.onclick = () => { bjCasa = bjValor(v); bjPintarJugando(); };
    $('bj-j-casa').appendChild(c);
  });
  function bjPintarJugando() {
    document.querySelectorAll('#bj-j-casa button').forEach(b =>
      b.classList.toggle('on', bjCasa !== null && +b.dataset.valor === bjCasa));
    $('bj-j-tuyas-txt').textContent = bjMias.length
      ? '— ' + bjMias.map(v => v === 11 ? 'A' : v).join(' + ') + ' = ' + bjTotal(bjMias).total
      : '';
    if (bjMias.length < 2 || bjCasa === null) {
      $('bj-j-respuesta').innerHTML = '<p class="hint centro">Mete tus cartas y la de la casa y te digo qué hacer.</p>';
      return;
    }
    const r = bjEstrategia(bjMias, bjCasa);
    $('bj-j-respuesta').innerHTML = respuestaHTML(BJ_NOMBRE[r.accion], r.porque);
  }
  $('bj-j-deshacer').onclick = () => { bjMias.pop(); bjPintarJugando(); };
  $('bj-j-limpiar').onclick = () => { bjMias = []; bjCasa = null; bjPintarJugando(); };
  bjPintarJugando();
  ['pk', 'bj'].forEach(pref => {
    $(pref + '-foto').onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      const img = $(pref + '-foto-img');
      img.src = URL.createObjectURL(f);
      img.hidden = false;
    };
  });

  /* ---------- Póker: entrenar ---------- */
  let pkMano = null, pkAciertos = leerMarcadores().pkAciertos|0, pkJugadas = leerMarcadores().pkJugadas|0, pkRespondido = false;
  function pkNuevaMano() {
    const mazo = barajaSin([]);
    for (let i = mazo.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
    }
    const enMesa = Math.random() < 0.5 ? 3 : 4; // flop o turn
    const mias = mazo.slice(0, 2), mesa = mazo.slice(2, 2 + enMesa);
    const bote = [20, 30, 40, 50, 60, 80, 100][Math.floor(Math.random() * 7)];
    const igualar = Math.max(5, Math.round(bote * [0.25, 0.5, 0.75, 1][Math.floor(Math.random() * 4)] / 5) * 5);
    pkMano = { mias, mesa, bote, igualar };
    pkRespondido = false;
    $('pk-t-mesa').innerHTML = mesaHTML(mias, mesa);
    $('pk-t-bote').innerHTML = `Bote: <strong>${bote} €</strong> · Te apuestan y tienes que igualar: <strong>${igualar} €</strong>`;
    $('pk-t-resultado').innerHTML = '';
    $('pk-t-siguiente').hidden = true;
    $('pk-t-iguala').disabled = $('pk-t-retira').disabled = false;
  }
  function pkResponder(iguala) {
    if (pkRespondido) return;
    pkRespondido = true;
    $('pk-t-iguala').disabled = $('pk-t-retira').disabled = true;
    const prob = pkProbabilidad(pkMano.mias, pkMano.mesa, 1, 3000);
    const necesario = pkMano.igualar / (pkMano.bote + pkMano.igualar);
    const consejo = pkConsejo(prob, pkMano.bote, pkMano.igualar);
    const acierto = iguala === (prob >= necesario);
    pkJugadas++; if (acierto) pkAciertos++;
    guardarMarcadores(); pintarMarcadores();
    $('pk-t-resultado').innerHTML = `<div class="resultado ${acierto ? 'bien' : 'mal'}">
      ${acierto ? '✅ <strong>¡Bien!</strong>' : `❌ <strong>No.</strong> Lo correcto era <strong>${consejo.orden}</strong>.`}
      <br>${consejo.porque}</div>`;
    $('pk-t-siguiente').hidden = false;
  }
  $('pk-t-iguala').onclick = () => pkResponder(true);
  $('pk-t-retira').onclick = () => pkResponder(false);
  $('pk-t-siguiente').onclick = pkNuevaMano;
  pkNuevaMano();
  pintarMarcadores();

  /* ---------- Póker: jugando ---------- */
  let pkMias = [], pkMesa = [], pkRango = null, pkRivales = 1;
  [14,13,12,11,10,9,8,7,6,5,4,3,2].forEach(r => {
    const b = document.createElement('button');
    b.textContent = rangoTxt(r); b.dataset.rango = r;
    b.onclick = () => {
      pkRango = r;
      document.querySelectorAll('#pk-j-rangos button').forEach(x => x.classList.toggle('on', +x.dataset.rango === r));
    };
    $('pk-j-rangos').appendChild(b);
  });
  PALOS.forEach((palo, s) => {
    const b = document.createElement('button');
    b.textContent = palo;
    if (s === 1 || s === 2) b.className = 'rojo';
    b.onclick = () => {
      if (pkRango === null) { $('pk-j-respuesta').innerHTML = '<p class="hint centro">Primero toca el número o letra de la carta.</p>'; return; }
      const carta = { r: pkRango, s };
      if ([...pkMias, ...pkMesa].some(c => c.r === carta.r && c.s === carta.s)) return;
      if (pkMias.length < 2) pkMias.push(carta);
      else if (pkMesa.length < 5) pkMesa.push(carta);
      else return;
      pkRango = null;
      document.querySelectorAll('#pk-j-rangos button').forEach(x => x.classList.remove('on'));
      pkPintarJugando();
    };
    $('pk-j-palos').appendChild(b);
  });
  document.querySelectorAll('#pk-j-rivales button').forEach(b => b.onclick = () => {
    pkRivales = +b.dataset.rivales;
    document.querySelectorAll('#pk-j-rivales button').forEach(x => x.classList.toggle('on', x === b));
    pkPintarJugando();
  });
  function pkPintarJugando() {
    $('pk-j-mesa').innerHTML = mesaHTML(
      [pkMias[0], pkMias[1]].filter(Boolean).length ? pkMias : [null, null], pkMesa);
    if (pkMias.length < 2) {
      $('pk-j-respuesta').innerHTML = '<p class="hint centro">Mete tus dos cartas y te digo qué hacer.</p>';
      return;
    }
    const bote = parseFloat($('pk-j-bote').value) || 0;
    const igualar = parseFloat($('pk-j-igualar').value) || 0;
    const prob = pkProbabilidad(pkMias, pkMesa, pkRivales, 2500);
    const consejo = pkConsejo(prob, bote, igualar);
    let extra = '';
    if (pkMesa.length === 5) {
      extra = `<br>Tu mano final es: <strong>${MANOS[categoriaDe(evaluar7(pkMias.concat(pkMesa)))]}</strong>.`;
    }
    $('pk-j-respuesta').innerHTML = respuestaHTML(consejo.orden, consejo.porque + extra);
  }
  $('pk-j-deshacer').onclick = () => {
    if (pkMesa.length) pkMesa.pop(); else pkMias.pop();
    pkPintarJugando();
  };
  $('pk-j-limpiar').onclick = () => { pkMias = []; pkMesa = []; pkPintarJugando(); };
  $('pk-j-bote').oninput = pkPintarJugando;
  $('pk-j-igualar').oninput = pkPintarJugando;
  pkPintarJugando();

  // Actualizar + service worker (red primero)
  $('update-btn').onclick = async () => {
    $('update-btn').textContent = '🔄 Actualizando…';
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
      location.reload();
    } finally { $('update-btn').textContent = '🔄 Actualizar · v' + VERSION; }
  };
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js?v=' + VERSION);
}

if (typeof module !== 'undefined') {
  module.exports = { bjEstrategia, bjTotal, evaluar7, categoriaDe, pkProbabilidad, pkConsejo, MANOS };
}
