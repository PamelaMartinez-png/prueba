/* ----- NAVEGACIÓN ----- */
document.querySelectorAll('.tab-btn').forEach(btn=>{//busca botones y hace un ciclo forEach ára revisarlos uno por uno
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-'+btn.dataset.tab).classList.add('active');
  });
});

/* ----- ALTERNAR NORMAL / PARTES ----- */
document.querySelectorAll('input[name="modo_funcion"]').forEach(radio => {
  radio.addEventListener('change', (e) => {
    if(e.target.value === 'normal') {
      document.getElementById('modo-normal-ui').classList.remove('hidden');
      document.getElementById('modo-partes-ui').classList.add('hidden');
    } else {
      document.getElementById('modo-normal-ui').classList.add('hidden');
      document.getElementById('modo-partes-ui').classList.remove('hidden');
    }
  });
});

/* ----- PRESETS ----- */
document.querySelectorAll('#modo-normal-ui .preset-buttons button').forEach(btn => {
  btn.addEventListener('click', ()=>{
    document.getElementById('f-input').value = btn.dataset.f;
    document.getElementById('L-input').value = btn.dataset.L;
    document.querySelector('input[name="modo_funcion"][value="normal"]').checked = true;
    document.getElementById('modo-normal-ui').classList.remove('hidden');
    document.getElementById('modo-partes-ui').classList.add('hidden');
  });
});
document.querySelectorAll('#modo-partes-ui .preset-buttons button').forEach(btn => {
  btn.addEventListener('click', ()=>{
    document.getElementById('f1-input').value = btn.dataset.f1;
    document.getElementById('a1-input').value = btn.dataset.a1;
    document.getElementById('b1-input').value = btn.dataset.b1;
    document.getElementById('f2-input').value = btn.dataset.f2;
    document.getElementById('a2-input').value = btn.dataset.a2;
    document.getElementById('b2-input').value = btn.dataset.b2;
    document.getElementById('L-partes-input').value = btn.dataset.L;
    document.querySelector('input[name="modo_funcion"][value="partes"]').checked = true;
    document.getElementById('modo-normal-ui').classList.add('hidden');
    document.getElementById('modo-partes-ui').classList.remove('hidden');
  });
});

/* ----- UTILIDADES ----- */
function renderMath(container){//crea una funcion que recibe un contenedor html
  if(window.renderMathInElement){//verifica si la libreria KaTeX ya cargo en el navegador
    renderMathInElement(container, { delimiters:[ {left:"$$", right:"$$", display:true}, {left:"\\(", right:"\\)", display:false} ] });//busca todos los simbolos $$ o \( para visualizacion
  }
}
function sanitizeExpr(expr) {//funcion para limpiar la funcion matematica que escribio el usuario
  if(!expr) return "";//si se deja vacio un texto para evitar errores
  return expr.replace(/(\d)([a-zA-Z])/g, '$1*$2');//Usa una Expresión Regular (Regex) para buscar un número seguido de una letra (ej. 2x) e inyectarle un asterisco en medio (2*x) para que la computadora sepa que es una multiplicación.
}
function toFraction(x, tol=1e-4) {//Inicia el algoritmo para convertir un decimal en fracción.
  if (typeof x !== 'number' || isNaN(x)) return null;
  let sign = Math.sign(x);//Guarda si el número era negativo o positivo y luego trabaja solo con su valor absoluto para facilitar la división.
  x = Math.abs(x);
  for(let d=1; d<=100; d++){//Inicia un ciclo probando denominadores del 1 al 100.
    let n = Math.round(x*d);//Calcula cuál sería el numerador multiplicando nuestro decimal por el denominador de prueba y redondeándolo.
    if(Math.abs(x - n/d) < tol) return {n: sign*n, d:d};//Si la diferencia entre nuestro decimal original y la fracción calculada es menor al margen de error (1e-4), encontramos la fracción exacta y la regresa.
  }
  return null;
}
function guessSymbolic(val){//Función para inferir si el decimal tiene pi.
  if(typeof val !== 'number' || isNaN(val)) return "0";
  if(Math.abs(val) < 1e-6) return "0";
  let fr = toFraction(val);
  if(fr) {
    if(fr.d === 1) return `${fr.n}`;
    return `\\frac{${fr.n}}{${fr.d}}`;
  }
  let frPiNum = toFraction(val / Math.PI);//Toma el resultado, lo divide entre $\pi$ y lo manda a la función anterior para ver si es una fracción exacta de pi (ej. si el resultado era 1.5708, al dividirlo entre pi da 0.5, que es 1/2. Por lo tanto, sabe que el resultado es pi/2).
  if(frPiNum) {
    let s = frPiNum.n < 0 ? "-" : "";
    let n = Math.abs(frPiNum.n);
    let nStr = n === 1 ? "" : n;
    if(frPiNum.d === 1) return `${s}${nStr === "" ? "\\pi" : nStr+"\\pi"}`;
    return `${s}\\frac{${nStr === "" ? "\\pi" : nStr+"\\pi"}}{${frPiNum.d}}`;
  }
  return Number(val.toFixed(4)).toString();
}
function simpson(fn, a, b, n=400){//Declara la función del método de Simpson 1/3, recibiendo la función a integrar (fn), límite inferior (a), límite superior (b) y divisiones del área (n, por defecto 400).
  if(a === b) return 0;//Si el límite inferior y superior son iguales, el área es cero.
  if(n % 2 !== 0) n++;//La regla de Simpson exige que n sea un número par; si no lo es, le suma 1.
  const h = (b-a)/n;// Calcula el ancho de cada pequeño fragmento bajo la curva ($\Delta x$ o paso $h$).
  let sum = fn(a) + fn(b);//Inicia la sumatoria evaluando la función en los extremos (los límites $a$ y $b$).
  for(let i=1;i<n;i++){//Inicia un ciclo para recorrer todos los puntos intermedios bajo la curva.
    const x = a + i*h;//Calcula la coordenada en X actual.
    sum += (i%2===0 ? 2 : 4) * fn(x);//Si la iteración es par, multiplica la evaluación de la función por 2; si es impar, la multiplica por 4 (esta es la fórmula matemática exacta de Simpson 1/3).
  }
  return sum * h/3;//Multiplica toda la suma por $h/3$ y devuelve el área final calculada.
}

//compilacion y evaluacion de funciones
function compileFn(expr){//Prepara el texto del usuario para ser evaluado miles de veces muy rápido.
  try {
      const node = math.compile(expr);//Usa la librería Math.js para transformar el texto (ej. x^2) en un "árbol de sintaxis abstracta" (código de máquina ejecutable).
      return (x)=> { try{ const v = node.evaluate({x:x});//Devuelve una nueva función de JavaScript que ya sabe cómo evaluar la $x$ que le pases. (El bloque interno tiene un try-catch para que si evalúas algo imposible, devuelva 0 y no congele la app).
          return (typeof v === 'number') ? v : math.re(v);
      }
      catch(e){
          return 0;
      }
      };
  } catch (error) {
      throw new Error(`Sintaxis matemática no válida en: "${expr}"`);
  }
}
function evalVal(str) {
  try { 
      let res = math.evaluate(sanitizeExpr(str)); 
      if (typeof res !== 'number' || isNaN(res)) throw new Error("Valor no numérico");
      return res;
  } catch(e) { 
      throw new Error(`No se pudo evaluar el valor: "${str}"`); 
  }
}
function toLatexStr(str) {
  if (typeof str !== 'string') return '';
  try {
    return math.parse(sanitizeExpr(str)).toTex();
  } catch(e) {
    return str.replace(/pi/g, '\\pi').replace(/\*/g, '');
  }
}

/* ----- INFERENCIA DE FÓRMULAS (mejorada) ----- */
function checkConstOnArray(arr, transform) {
    const eps = 1e-5;
    let C = null;
    for(const d of arr) {
        const val = transform(d.v, d.n);
        if(!isFinite(val)) return null;
        if(C === null) C = val;
        else if(Math.abs(val - C) > eps) return null;
    }
    return C;
}

function inferFormula(vals, N) {
  const eps = 1e-5;
  const nz = vals.map((v, i) => ({v, n: i+1})).filter(d => Math.abs(d.v) > eps);
  if (nz.length === 0) return "0";

  const checkConst = (transform) => {
      let C = null;
      for(const d of nz) {
          const val = transform(d.v, d.n);
          if(!isFinite(val)) return null;
          if(C === null) C = val;
          else if(Math.abs(val - C) > eps) return null;
      }
      return C;
  };

  // 1. Constante
  let C = checkConst((v)=>v);
  if(C !== null) return guessSymbolic(C);

  // 2. C / n
  C = checkConst((v,n)=>v*n);
  if(C !== null) return `\\frac{${guessSymbolic(C)}}{n}`;

  // 3. C / n^2
  C = checkConst((v,n)=>v*n*n);
  if(C !== null) return `\\frac{${guessSymbolic(C)}}{n^2}`;

  // 4. C * (-1)^n / n
  C = checkConst((v,n)=>v*n*Math.pow(-1, n));
  if(C !== null) return `${guessSymbolic(C)} \\cdot \\frac{(-1)^n}{n}`;

  // 5. C * (-1)^n / n^2
  C = checkConst((v,n)=>v*n*n*Math.pow(-1, n));
  if(C !== null) return `${guessSymbolic(C)} \\cdot \\frac{(-1)^n}{n^2}`;

  // 6. C * ((-1)^n - 1) / n  (solo impares)
  let oddNz = nz.filter(d => d.n % 2 === 1);
  if(oddNz.length > 0) {
      let C_odd = checkConstOnArray(oddNz, (v,n)=>v*n/(Math.pow(-1, n)-1));
      if(C_odd !== null) return `${guessSymbolic(C_odd)} \\cdot \\frac{(-1)^n - 1}{n}`;
  }

  // 7. C * ((-1)^n - 1) / n^2
  let oddNz2 = nz.filter(d => d.n % 2 === 1);
  if(oddNz2.length > 0) {
      let C_odd2 = checkConstOnArray(oddNz2, (v,n)=>v*n*n/(Math.pow(-1, n)-1));
      if(C_odd2 !== null) return `${guessSymbolic(C_odd2)} \\cdot \\frac{(-1)^n - 1}{n^2}`;
  }

  // 8. Solo pares: C / (n^2 - 1)
  let evenNz = nz.filter(d => d.n % 2 === 0);
  if(evenNz.length > 0) {
      let C_even = checkConstOnArray(evenNz, (v,n)=>v*(n*n - 1));
      if(C_even !== null) {
          return `\\begin{cases} \\frac{${guessSymbolic(C_even)}}{n^2 - 1} & \\text{si } n \\text{ es par} \\\\ 0 & \\text{si } n \\text{ es impar} \\end{cases}`;
      }
  }

  // 9. Solo pares: C / n  (i.e., C/k -> 2C/n)
  let evenNz2 = nz.filter(d => d.n % 2 === 0);
  if(evenNz2.length > 0) {
      let C_even2 = checkConstOnArray(evenNz2, (v,n)=>v*n/2);
      if(C_even2 !== null) {
          return `\\begin{cases} \\frac{${guessSymbolic(2*C_even2)}}{n} & \\text{si } n \\text{ es par} \\\\ 0 & \\text{si } n \\text{ es impar} \\end{cases}`;
      }
  }

  // 10. Solo impares: C / n
  let oddNz3 = nz.filter(d => d.n % 2 === 1);
  if(oddNz3.length > 0) {
      let C_odd3 = checkConstOnArray(oddNz3, (v,n)=>v*n/2);
      if(C_odd3 !== null) {
          return `\\begin{cases} \\frac{${guessSymbolic(2*C_odd3)}}{n} & \\text{si } n \\text{ es impar} \\\\ 0 & \\text{si } n \\text{ es par} \\end{cases}`;
      }
  }

  return "\\text{(No se pudo inferir fórmula cerrada)}";
}

/* ----- CONSTRUIR SERIE FINAL CON FÓRMULA ----- */
function buildFinalSeries(a0_half_sym, a_formula, b_formula, tipo, L_tex, isPi) {
    let parts = [];
    if (tipo !== 'impar' && a0_half_sym !== '0') {
        parts.push(a0_half_sym);
    }

    const arg = isPi ? `nx` : `\\frac{n\\pi x}{${L_tex}}`;

    function parseFormula(formula, kind) {
        if (formula === '0') return null;
        const caseMatch = formula.match(/\\begin\{cases\}(.*?)\\end\{cases\}/s);
        if (caseMatch) {
            const casesText = caseMatch[1];
            const parMatch = casesText.match(/(.+?)\s*&\s*\\text\{si\s+n\s+es\s+par\}/);
            const imparMatch = casesText.match(/(.+?)\s*&\s*\\text\{si\s+n\s+es\s+impar\}/);
            let expr = null, condition = '';
            if (parMatch) {
                expr = parMatch[1].trim();
                condition = 'par';
            } else if (imparMatch) {
                expr = imparMatch[1].trim();
                condition = 'impar';
            } else {
                const lines = casesText.split('\\\\').map(s => s.trim());
                for (let line of lines) {
                    if (!line.includes('0')) {
                        const parts2 = line.split('&');
                        if (parts2.length >= 2) {
                            expr = parts2[0].trim();
                            if (parts2[1].includes('par')) condition = 'par';
                            else if (parts2[1].includes('impar')) condition = 'impar';
                            break;
                        }
                    }
                }
            }
            if (expr) {
                let indexVar, sumFrom;
                if (condition === 'par') {
                    indexVar = '2k';
                    sumFrom = 'k=1';
                } else if (condition === 'impar') {
                    indexVar = '2k-1';
                    sumFrom = 'k=1';
                } else {
                    indexVar = 'n';
                    sumFrom = 'n=1';
                }
                let exprReplaced = expr.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, (match, num, den) => {
                    let newNum = num.replace(/n/g, indexVar);
                    let newDen = den.replace(/n/g, indexVar);
                    return `\\frac{${newNum}}{${newDen}}`;
                });
                exprReplaced = exprReplaced.replace(/n/g, indexVar);
                let argReplaced = arg.replace(/n/g, indexVar);
                return { expr: exprReplaced, indexVar, sumFrom, arg: argReplaced, condition };
            }
        }
        return { expr: formula, indexVar: 'n', sumFrom: 'n=1', arg: arg, condition: 'todas' };
    }

    if (tipo !== 'impar' && a_formula !== '0') {
        const info = parseFormula(a_formula, 'cos');
        if (info) {
            const term = `${info.expr}\\cos\\left(${info.arg}\\right)`;
            parts.push(`\\sum_{${info.sumFrom}}^{\\infty} ${term}`);
        }
    }
    if (tipo !== 'par' && b_formula !== '0') {
        const info = parseFormula(b_formula, 'sin');
        if (info) {
            const term = `${info.expr}\\sin\\left(${info.arg}\\right)`;
            parts.push(`\\sum_{${info.sumFrom}}^{\\infty} ${term}`);
        }
    }

    if (parts.length === 0) return '0';
    let result = parts.join(' + ');
    result = result.replace(/\+ -/g, '- ');
    return result;
}

/* ----- FOURIER PRINCIPAL ----- */
document.getElementById('btn-calc-fourier').addEventListener('click', () => {
    const out = document.getElementById('fourier-output');
    out.innerHTML = `<div class="card"><p style="color:#d8572a; font-weight:bold;">Procesando...</p></div>`;
    try {
        calcularFourier(out);
    } catch (error) {
        console.error(error);
        out.innerHTML = `
            <div class="card" style="border-color: #d8572a; background-color: #fff8f3;">
                <h2 style="color: #d8572a;">⚠️ Error al calcular</h2>
                <p>Revisa la sintaxis de la función y los límites.</p>
                <p style="font-size:13px;color:#666;font-family:monospace;background:#eef3ef;padding:10px;">${error.message}</p>
            </div>`;
    }
});

function calcularFourier(out){
  const isPartes = document.querySelector('input[name="modo_funcion"]:checked').value === 'partes';
  const tipo = document.getElementById('serie-tipo').value;

  let f, fLatex, L_val, L_str, N;
  let tramos = [];

  if(!isPartes) {
    const exprRaw = sanitizeExpr(document.getElementById('f-input').value.trim());
    L_str = document.getElementById('L-input').value.trim();
    L_val = evalVal(L_str);
    if(L_val <= 0) throw new Error("L debe ser > 0.");
    N = Math.min(30, Math.max(1, parseInt(document.getElementById('N-input').value)));
    let fnBase = compileFn(exprRaw);
    f = fnBase;
    fLatex = toLatexStr(exprRaw);
    tramos.push({ expr: exprRaw, a: -L_val, b: L_val, aStr: `-${L_str}`, bStr: L_str, fn: fnBase });
  } else {
    const f1Str = sanitizeExpr(document.getElementById('f1-input').value.trim());
    const a1Str = document.getElementById('a1-input').value.trim();
    const b1Str = document.getElementById('b1-input').value.trim();
    const f2Str = sanitizeExpr(document.getElementById('f2-input').value.trim());
    const a2Str = document.getElementById('a2-input').value.trim();
    const b2Str = document.getElementById('b2-input').value.trim();
    L_str = document.getElementById('L-partes-input').value.trim();
    L_val = evalVal(L_str);
    if(L_val <= 0) throw new Error("L debe ser > 0.");
    N = Math.min(30, Math.max(1, parseInt(document.getElementById('N-partes-input').value)));

    let fn1 = compileFn(f1Str);
    let fn2 = compileFn(f2Str);
    let a1 = evalVal(a1Str), b1 = evalVal(b1Str);
    let a2 = evalVal(a2Str), b2 = evalVal(b2Str);

    tramos.push({ expr: f1Str, a: a1, b: b1, aStr: a1Str, bStr: b1Str, fn: fn1 });
    tramos.push({ expr: f2Str, a: a2, b: b2, aStr: a2Str, bStr: b2Str, fn: fn2 });

    f = (x) => {
      if(x >= a1 && x <= b1) return fn1(x);
      if(x > a2 && x <= b2) return fn2(x);
      return 0;
    };
    fLatex = `\\begin{cases} ${toLatexStr(f1Str)} & \\text{para } ${toLatexStr(a1Str)} < x < ${toLatexStr(b1Str)} \\\\ ${toLatexStr(f2Str)} & \\text{para } ${toLatexStr(a2Str)} < x < ${toLatexStr(b2Str)} \\end{cases}`;
  }

  const pi_L = Math.PI / L_val;
  let fEff = f;
  if(tipo === 'par'){ fEff = (x)=> f(Math.abs(x)); } 
  else if(tipo === 'impar'){ fEff = (x)=> Math.sign(x) * f(Math.abs(x)) || 0; }

  let a0 = 0;
  if(isPartes && tipo === 'general') {
    a0 = (1/L_val) * (simpson(tramos[0].fn, tramos[0].a, tramos[0].b) + simpson(tramos[1].fn, tramos[1].a, tramos[1].b));
  } else {
    a0 = (1/L_val) * simpson(fEff, -L_val, L_val);
  }

  const coefs = [];
  for(let n=1; n<=N; n++){
    let an = 0, bn = 0;
    if(tipo !== 'impar'){
      if(isPartes && tipo === 'general') {
         an = (1/L_val) * (simpson(x=> tramos[0].fn(x)*Math.cos(n*pi_L*x), tramos[0].a, tramos[0].b) + 
                           simpson(x=> tramos[1].fn(x)*Math.cos(n*pi_L*x), tramos[1].a, tramos[1].b));
      } else {
         an = (1/L_val) * simpson(x=> fEff(x)*Math.cos(n*pi_L*x), -L_val, L_val);
      }
    }
    if(tipo !== 'par'){
      if(isPartes && tipo === 'general') {
         bn = (1/L_val) * (simpson(x=> tramos[0].fn(x)*Math.sin(n*pi_L*x), tramos[0].a, tramos[0].b) + 
                           simpson(x=> tramos[1].fn(x)*Math.sin(n*pi_L*x), tramos[1].a, tramos[1].b));
      } else {
         bn = (1/L_val) * simpson(x=> fEff(x)*Math.sin(n*pi_L*x), -L_val, L_val);
      }
    }
    coefs.push({n, an, bn});
  }

  function serie(x){
    let s = a0/2;
    for(const c of coefs){ s += c.an*Math.cos(c.n*pi_L*x) + c.bn*Math.sin(c.n*pi_L*x); }
    return s;
  }

  renderFourierOutput({ out, isPartes, tramos, fLatex, L_val, L_str, N, tipo, a0, coefs, pi_L, f, fEff, serie});
}

function renderFourierOutput(data){
  const { out, isPartes, tramos, fLatex, L_val, L_str, N, tipo, a0, coefs, pi_L, f, fEff, serie} = data;
  const isPi = Math.abs(L_val - Math.PI) < 0.01;
  let L_tex = toLatexStr(L_str);

  let html = `<div class="card">`;
  html += `<h2>Desarrollo Algebraico <span class="tag">N = ${N}</span></h2>`;
  html += `<div class="steps">`;

  // Paso 1
  html += `<div class="step"><div class="step-title">Paso 1 · Función Analizada</div><div class="math">$$ f(x) = ${fLatex} $$</div></div>`;

  // Paso 2: Integrales
  let integral_a0_setup = "", integral_an_setup = "", integral_bn_setup = "";
  if(isPartes && tipo === 'general') {
    let t1 = tramos[0], t2 = tramos[1];
    integral_a0_setup = `a_0 = \\frac{1}{${L_tex}} \\left[ \\int_{${toLatexStr(t1.aStr)}}^{${toLatexStr(t1.bStr)}} ${toLatexStr(t1.expr)} \\,dx + \\int_{${toLatexStr(t2.aStr)}}^{${toLatexStr(t2.bStr)}} ${toLatexStr(t2.expr)} \\,dx \\right]`;
    let cos_arg = isPi ? `nx` : `\\frac{n\\pi x}{${L_tex}}`;
    integral_an_setup = `a_n = \\frac{1}{${L_tex}} \\left[ \\int_{${toLatexStr(t1.aStr)}}^{${toLatexStr(t1.bStr)}} ${toLatexStr(t1.expr)} \\cos(${cos_arg}) \\,dx + \\int_{${toLatexStr(t2.aStr)}}^{${toLatexStr(t2.bStr)}} ${toLatexStr(t2.expr)} \\cos(${cos_arg}) \\,dx \\right]`;
    integral_bn_setup = `b_n = \\frac{1}{${L_tex}} \\left[ \\int_{${toLatexStr(t1.aStr)}}^{${toLatexStr(t1.bStr)}} ${toLatexStr(t1.expr)} \\sin(${cos_arg}) \\,dx + \\int_{${toLatexStr(t2.aStr)}}^{${toLatexStr(t2.bStr)}} ${toLatexStr(t2.expr)} \\sin(${cos_arg}) \\,dx \\right]`;
  } else {
    integral_a0_setup = `a_0 = \\frac{1}{${L_tex}}\\int_{-${L_tex}}^{${L_tex}} f(x)\\,dx`;
    let arg = isPi ? `nx` : `\\frac{n\\pi x}{${L_tex}}`;
    integral_an_setup = `a_n = \\frac{1}{${L_tex}}\\int_{-${L_tex}}^{${L_tex}} f(x)\\cos(${arg})\\,dx`;
    integral_bn_setup = `b_n = \\frac{1}{${L_tex}}\\int_{-${L_tex}}^{${L_tex}} f(x)\\sin(${arg})\\,dx`;
  }
  html += `<div class="step"><div class="step-title">Paso 2 · Planteamiento de Integrales</div><div class="math">$$ ${integral_a0_setup} $$</div><div class="math">$$ ${integral_an_setup} $$</div><div class="math">$$ ${integral_bn_setup} $$</div></div>`;

  // Paso 3: a0
  if(tipo !== 'impar'){
    html += `<div class="step"><div class="step-title">Paso 3 · Valor de a₀</div><div class="math">$$ a_0 \\approx ${guessSymbolic(a0)} \\implies \\frac{a_0}{2} = ${guessSymbolic(a0/2)} $$</div></div>`;
  }

  // Paso 4: Tabla
  html += `<div class="step"><div class="step-title">Paso 4 · Coeficientes numéricos (aₙ, bₙ)</div><div class="table-wrap"><table class="coef"><tr><th>n</th>`;
  if(tipo !== 'impar') html += `<th>aₙ</th>`;
  if(tipo !== 'par') html += `<th>bₙ</th>`;
  html += `</tr>`;
  for(const c of coefs){
    html += `<tr><td>${c.n}</td>`;
    if(tipo !== 'impar') html += `<td>\\(${guessSymbolic(c.an)}\\)</td>`;
    if(tipo !== 'par') html += `<td>\\(${guessSymbolic(c.bn)}\\)</td>`;
    html += `</tr>`;
  }
  html += `</table></div></div>`;

  // Paso 4.5: Fórmulas inferidas
  const aVals = coefs.map(c => c.an);
  const bVals = coefs.map(c => c.bn);
  const aFormula = inferFormula(aVals, N);
  const bFormula = inferFormula(bVals, N);

  html += `<div class="step" style="border-left-color: #d8572a;">`;
  html += `<div class="step-title">✨ Paso 4.5 · Fórmula general inferida</div>`;
  html += `<div class="info-note">💡 Las fórmulas se infieren automáticamente a partir de los primeros ${N} coeficientes.</div>`;
  if (tipo !== 'impar') {
      html += `<div class="math" style="margin-top:8px;">$$ a_n = ${aFormula} $$</div>`;
  }
  if (tipo !== 'par') {
      html += `<div class="math" style="margin-top:8px;">$$ b_n = ${bFormula} $$</div>`;
  }
  if (tipo === 'par') {
      html += `<div class="math">$$ b_n = 0 $$</div>`;
  }
  if (tipo === 'impar') {
      html += `<div class="math">$$ a_n = 0 $$</div>`;
  }
  html += `</div>`;

  // Paso 5: Suma parcial (numérica)
  let serieLatex = '';
  if(tipo !== 'impar'){
    let a0_half = a0 / 2;
    if (Math.abs(a0_half) > 1e-9) {
        serieLatex += `${guessSymbolic(a0_half)}`;
    }
  }
  let terms = [];
  for(const c of coefs){
    let nx_str = isPi ? ((c.n === 1) ? 'x' : `${c.n}x`) : `\\frac{${c.n}\\pi x}{${L_tex}}`;
    if(tipo !== 'impar' && Math.abs(c.an) > 1e-9){
      let valStr = guessSymbolic(c.an);
      if(valStr === "1") valStr = "";
      else if(valStr === "-1") valStr = "-";
      terms.push(`${valStr}\\cos\\left(${nx_str}\\right)`);
    }
    if(tipo !== 'par' && Math.abs(c.bn) > 1e-9){
      let valStr = guessSymbolic(c.bn);
      if(valStr === "1") valStr = "";
      else if(valStr === "-1") valStr = "-";
      terms.push(`${valStr}\\sin\\left(${nx_str}\\right)`);
    }
  }
  if (terms.length > 0) {
    let termsStr = terms.join(' + ');
    termsStr = termsStr.replace(/\+ -/g, '- ');
    if (serieLatex) {
      serieLatex += (termsStr.startsWith('-') ? ' ' : ' + ') + termsStr;
    } else {
      serieLatex = termsStr;
    }
  }
  if(!serieLatex.trim()) serieLatex = '0';

  html += `<div class="step">
    <div class="step-title">Paso 5 · Suma parcial (aproximación con N=${N} términos)</div>
    <div class="math">$$ f(x) \\approx ${serieLatex} $$</div>
  </div>`;

  // Paso 6 - Respuesta final (serie exacta)
  const a0_half_sym = tipo !== 'impar' ? guessSymbolic(a0/2) : '0';
  const finalSeries = buildFinalSeries(a0_half_sym, aFormula, bFormula, tipo, L_tex, isPi);
  
  html += `<div class="step final-answer">
    <div class="step-title">📌 Paso 6 · Respuesta final (serie de Fourier exacta)</div>
    <div class="math">$$ \\boxed{ f(x) = ${finalSeries} } $$</div>
    <div class="info-note" style="margin-top:8px;"></div>
  </div>`;

  html += `</div>`; 
  html += `<h2 style="margin-top:24px;">Gráfica (original vs. serie)</h2>`;
  html += `<div id="plot-fourier" class="plot"></div></div>`; 

  out.innerHTML = html;
  renderMath(out);

  // Gráfica
  const xs = []; const ysOrig = []; const ysSerie = [];
  const stepsPlot = 400;
  const xMin = -2*L_val, xMax = 2*L_val;
  for(let i=0;i<=stepsPlot;i++){
    const x = xMin + (xMax-xMin)*i/stepsPlot;
    xs.push(x);
    let xm = ((x + L_val) % (2*L_val) + (2*L_val)) % (2*L_val) - L_val;
    let val;
    if(tipo === 'general') val = f(xm);
    else if(tipo === 'par') val = fEff(((xm+L_val)%(2*L_val)+(2*L_val))%(2*L_val) - L_val);
    else val = fEff(xm);
    ysOrig.push(val);
    ysSerie.push(serie(x));
  }

  Plotly.newPlot('plot-fourier', [
    {x:xs, y:ysOrig, mode:'lines', name:'f(x)', line:{dash:'dot', color:'#888', width:2}},
    {x:xs, y:ysSerie, mode:'lines', name:`Serie (N=${N})`, line:{color:'#d8572a', width:2.5}}
  ], {
    margin:{t:10,r:20,l:45,b:35}, xaxis:{title:'x'}, yaxis:{title:'f(x)'}, legend:{orientation:'h', y:-0.2}
  }, {displayModeBar:false, responsive:true});
}

/* ----- COMPLEJOS ----- */
document.querySelectorAll('#panel-complejos .examples button').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.getElementById('cx-input').value = btn.dataset.expr;
    calcularComplejo();
  });
});
document.getElementById('btn-calc-complejo').addEventListener('click', calcularComplejo);
document.getElementById('cx-input').addEventListener('keydown', e=>{ if(e.key === 'Enter') calcularComplejo(); });

function fmtNum(n, dec=4){
  if(Math.abs(n) < 1e-10) n = 0;
  return Number(n.toFixed(dec)).toString();
}
function complexToStr(z){
  const re = fmtNum(z.re), im = fmtNum(Math.abs(z.im));
  if(z.im === 0) return `${re}`;
  if(z.re === 0) return `${z.im<0?'-':''}${im}i`;
  return `${re} ${z.im<0?'-':'+'} ${im}i`;
}
function calcularComplejo(){
  const out = document.getElementById('complejo-output');
  try {
      const exprRaw = sanitizeExpr(document.getElementById('cx-input').value.trim());
      out.innerHTML = '';
      if(!exprRaw){ return; }
      let result = math.evaluate(exprRaw);
      let z;
      if(typeof result === 'number'){ z = math.complex(result, 0); } 
      else if(result && result.re !== undefined){ z = result; } 
      else { throw new Error("El resultado no es un número complejo simple."); }
      const re = z.re, im = z.im;
      const modulo = Math.sqrt(re*re + im*im);
      const argumento = Math.atan2(im, re);
      const argDeg = argumento * 180/Math.PI;
      let html = `<div class="card"><h2>Resultado <span class="tag alt">${exprRaw}</span></h2>`;
      html += `<div class="result-box"><div class="math">$$ ${exprRaw.replace(/\*/g,'\\cdot ')} = ${complexToStr(z).replace('i','\\,i')} $$</div>`;
      html += `<div class="pill-row"><span class="pill re">Parte real: ${fmtNum(re)}</span><span class="pill im">Parte imaginaria: ${fmtNum(im)}</span><span class="pill">Módulo |z| = ${fmtNum(modulo)}</span><span class="pill">Argumento = ${fmtNum(argumento)} rad (${fmtNum(argDeg,2)}°)</span></div></div>`;
      html += `<div class="steps" style="margin-top:18px;">${explainExpression(exprRaw, z)}</div>`;
      html += `<h2 style="margin-top:22px;">Plano complejo</h2><div id="plot-complejo" class="plot small"></div></div>`;
      out.innerHTML = html;
      renderMath(out);
      const lim = Math.max(2, Math.abs(re)*1.4, Math.abs(im)*1.4, modulo*1.2);
      const arcX = [], arcY = [];
      const arcR = Math.min(modulo, lim) * 0.35 + 0.15;
      for(let i=0;i<=24;i++){
        const a = 0 + (argumento-0)*i/24;
        arcX.push(arcR*Math.cos(a)); arcY.push(arcR*Math.sin(a));
      }
      Plotly.newPlot('plot-complejo', [
        {x:[-lim,lim], y:[0,0], mode:'lines', line:{color:'#999', width:1}, showlegend:false, hoverinfo:'skip'},
        {x:[0,0], y:[-lim,lim], mode:'lines', line:{color:'#999', width:1}, showlegend:false, hoverinfo:'skip'},
        {x:[0,re], y:[0,im], mode:'lines+markers', name:'z = '+complexToStr(z), line:{color:'#d8572a', width:3}, marker:{size:[0,9], color:'#d8572a'}},
        {x:arcX, y:arcY, mode:'lines', line:{color:'#2f6f5e', dash:'dot', width:1.5}, name:'argumento', hoverinfo:'skip'}
      ], {
        margin:{t:10,r:20,l:45,b:35}, xaxis:{title:'Re(z)', range:[-lim,lim], zeroline:false}, yaxis:{title:'Im(z)', range:[-lim,lim], zeroline:false, scaleanchor:'x'}, legend:{orientation:'h', y:-0.25}
      }, {displayModeBar:false, responsive:true});
  } catch (error) {
      out.innerHTML = `
        <div class="card" style="border-color: #2f6f5e;">
            <h2 style="color: #2f6f5e;">⚠️ Error matemático</h2>
            <p style="font-size:13px;color:#666;font-family:monospace;">${error.message}</p>
        </div>`;
  }
}
function explainExpression(expr, z){
  const e = expr.replace(/\s+/g,'');
  if(/^1\/i$/i.test(e) || /^1\/\(i\)$/i.test(e)){
    return `<div class="step"><div class="step-title">¿Por qué 1/i = -i?</div><p>Multiplicamos por <span class="math">i</span>:</p><div class="math">$$ \\frac{1}{i} = \\frac{i}{i^2} = \\frac{i}{-1} = -i $$</div></div>`;
  }
  let mPow = e.match(/^i\^(-?\d+)$/i) || e.match(/^\(?i\)?\^(-?\d+)$/i);
  if(mPow){
    const n = parseInt(mPow[1]); const nm = ((n%4)+4)%4; const cycle = {0:'1', 1:'i', 2:'-1', 3:'-i'};
    return `<div class="step"><div class="step-title">Potencias de i</div><div class="math">$$ i^{${n}} = i^{${nm}} = ${cycle[nm]} $$</div></div>`;
  }
  if(/^conj\(/i.test(e)) return `<div class="step"><div class="step-title">Conjugado</div><p>Se cambia el signo de la parte imaginaria.</p></div>`;
  if(/^abs\(/i.test(e)) return `<div class="step"><div class="step-title">Módulo</div><p><span class="math">\\sqrt{a^2+b^2}</span></p></div>`;
  return `<div class="step"><div class="step-title">Explicación</div><p>Usando <span class="math">i^2 = -1</span>.</p></div>`;
}

/* ----- INICIALIZAR ----- */
window.addEventListener('DOMContentLoaded', ()=>{
  try {
      renderMath(document.body);
      document.getElementById('btn-calc-fourier').click();
      document.getElementById('btn-calc-complejo').click();
  } catch (e) {
      console.warn("Inicialización automática:", e);
  }
});