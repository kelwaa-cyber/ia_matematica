function calcular() {
    const input = document.getElementById('input').value.trim();
    const resultadoDiv = document.getElementById('resultado');
    resultadoDiv.innerHTML = ''; // Limpiar resultados previos

    if (!input) {
        resultadoDiv.innerHTML = '<p>Error: Ingresa una expresión válida.</p>';
        return;
    }

    try {
        // Detectar si es ecuación (contiene '=' y 'x')
        if (input.includes('=') && input.includes('x')) {
            resolverEcuacion(input);
        } else {
            // Evaluar expresión matemática con Math.js (más rápido para no simbólicas)
            const resultado = math.evaluate(input);
            explicarExpresion(input, resultado);
        }
    } catch (e) {
        resultadoDiv.innerHTML = `<p>Error: Expresión inválida. Detalles: ${e.message}</p>`;
    }
}

function explicarExpresion(expresion, resultado) {
    const resultadoDiv = document.getElementById('resultado');
    let pasos = `<p><strong>Expresión:</strong> ${expresion}</p>`;
    
    // Explicación paso a paso simplificada
    pasos += `<p><strong>Paso 1:</strong> Evaluar la expresión usando reglas matemáticas estándar.</p>`;
    
    // Desglosar si hay funciones comunes
    if (expresion.includes('sin') || expresion.includes('cos') || expresion.includes('tan')) {
        pasos += `<p><strong>Paso 2:</strong> Calcular funciones trigonométricas (usa 'deg' para grados, ej. sin(30 deg)).</p>`;
    }
    if (expresion.includes('log') || expresion.includes('ln')) {
        pasos += `<p><strong>Paso 2:</strong> Calcular logaritmos (log es base 10, ln es natural).</p>`;
    }
    if (expresion.includes('^') || expresion.includes('sqrt')) {
        pasos += `<p><strong>Paso 2:</strong> Calcular potencias y raíces.</p>`;
    }
    if (expresion.includes('+') || expresion.includes('-') || expresion.includes('*') || expresion.includes('/')) {
        pasos += `<p><strong>Paso 2:</strong> Realizar operaciones aritméticas en orden (multiplicación/división primero, luego suma/resta).</p>`;
    }
    
    pasos += `<p><strong>Resultado:</strong> ${resultado}</p>`;
    resultadoDiv.innerHTML = pasos;
}

function resolverEcuacion(ecuacion) {
    const resultadoDiv = document.getElementById('resultado');
    try {
        // Usar nerdamer para resolver la ecuación
        const solucionesRaw = nerdamer.solve(ecuacion, 'x');
        
        // Asegurar que sea un array (nerdamer puede devolver un solo valor)
        const soluciones = Array.isArray(solucionesRaw) ? solucionesRaw : [solucionesRaw];
        
        let pasos = `<p><strong>Ecuación:</strong> ${ecuacion}</p>`;
        
        // Detectar tipo de ecuación y generar pasos detallados
        if (esLineal(ecuacion)) {
            pasos += explicarLineal(ecuacion);
        } else if (esCuadratica(ecuacion)) {
            pasos += explicarCuadratica(ecuacion);
        } else {
            // Para ecuaciones complejas, pasos genéricos
            pasos += `<p><strong>Paso 1:</strong> Simplificar la ecuación moviendo términos para aislar x (ej. llevar constantes al lado derecho).</p>`;
            pasos += `<p><strong>Paso 2:</strong> Resolver algebraicamente usando métodos apropiados.</p>`;
        }
        
        if (soluciones.length === 0 || (soluciones.length === 1 && soluciones[0] === null)) {
            pasos += `<p><strong>Resultado:</strong> No hay soluciones reales.</p>`;
        } else {
            // Convertir soluciones a strings legibles
            const solsStrings = soluciones.map(sol => sol.toString());
            pasos += `<p><strong>Resultado:</strong> x = ${solsStrings.join(' o x = ')}</p>`;
        }
        
        resultadoDiv.innerHTML = pasos;
    } catch (e) {
        resultadoDiv.innerHTML = `<p>Error: Ecuación no resoluble. Usa formato como "2x - 8 = 4" o "x^2 - 4 = 0". Detalles: ${e.message}</p>`;
    }
}

// Función para detectar si es ecuación lineal (ax + b = c)
function esLineal(ecuacion) {
    const partes = ecuacion.split('=');
    if (partes.length !== 2) return false;
    const izquierda = partes[0].trim();
    // Verificar si contiene 'x' pero no 'x^' (para evitar cuadráticas)
    return izquierda.includes('x') && !izquierda.includes('x^');
}

// Función para detectar si es ecuación cuadrática (ax^2 + bx + c = 0)
function esCuadratica(ecuacion) {
    const partes = ecuacion.split('=');
    if (partes.length !== 2) return false;
    const izquierda = partes[0].trim();
    return izquierda.includes('x^2');
}

// Explicación detallada para ecuaciones lineales
function explicarLineal(ecuacion) {
    const partes = ecuacion.split('=');
    const izquierda = partes[0].trim();
    const derecha = partes[1].trim();
    
    // Parsear coeficientes simples (asumiendo formato ax + b = c)
    const match = izquierda.match(/(\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)?/);
    if (!match) return '<p><strong>Paso 1:</strong> Ecuación lineal detectada, pero formato complejo. Simplificar manualmente.</p>';
    
    const a = parseFloat(match[1] || 1);
    const b = match[2] ? eval(match[2].replace(/\s/g, '')) : 0;
    const c = parseFloat(derecha);
    
    let pasos = `<p><strong>Paso 1:</strong> Identificar términos: coeficiente de x es ${a}, constante en izquierda es ${b}, constante en derecha es ${c}.</p>`;
    if (b !== 0) {
        const signo = b > 0 ? '-' : '+';
        const absB = Math.abs(b);
        pasos += `<p><strong>Paso 2:</strong> Mover ${b} al lado derecho: ${signo} ${absB} a ambos lados. Resultado: ${a}x = ${c} ${b > 0 ? '-' : '+'} ${absB}.</p>`;
        pasos += `<p><strong>Paso 3:</strong> Simplificar derecha: ${a}x = ${c + (b > 0 ? -absB : absB)}.</p>`;
    } else {
        pasos += `<p><strong>Paso 2:</strong> No hay constantes en izquierda, ecuación ya simplificada: ${a}x = ${c}.</p>`;
    }
    pasos += `<p><strong>Paso 4:</strong> Dividir ambos lados por ${a}: x = ${(c - b) / a}.</p>`;
    return pasos;
}

// Explicación detallada para ecuaciones cuadráticas
function explicarCuadratica(ecuacion) {
    const partes = ecuacion.split('=');
    const izquierda = partes[0].trim();
    const derecha = partes[1].trim();
    
    // Parsear coeficientes (asumiendo ax^2 + bx + c = 0)
    const match = izquierda.match(/(\d*\.?\d*)\s*x\^2\s*([+-]\s*\d*\.?\d*)\s*x\s*([+-]\s*\d*\.?\d*)?/);
    if (!match) return '<p><strong>Paso 1:</strong> Ecuación cuadrática detectada, pero formato complejo. Usar fórmula cuadrática.</p>';
    
    const a = parseFloat(match[1] || 1);
    const b = match[2] ? eval(match[2].replace(/\s/g, '')) : 0;
    const c = match[3] ? eval(match[3].replace(/\s/g, '')) : 0;
    const d = parseFloat(derecha); // Asumir = 0 para estándar
    
    let pasos = `<p><strong>Paso 1:</strong> Identificar coeficientes: a = ${a}, b = ${b}, c = ${c - d} (ajustado para = 0).</p>`;
    pasos += `<p><strong>Paso 2:</strong> Usar fórmula cuadrática: x = [-b ± sqrt(b² - 4ac)] / 2a.</p>`;
    const discriminante = b*b - 4*a*(c - d);
    pasos += `<p><strong>Paso 3:</strong> Calcular discriminante: b² - 4ac = ${b}² - 4*${a}*${c - d} = ${discriminante}.</p>`;
    if (discriminante > 0) {
        pasos += `<p><strong>Paso 4:</strong> Dos soluciones reales: x = [${-b} ± sqrt(${discriminante})] / ${2*a}.</p>`;
    } else if (discriminante === 0) {
        pasos += `<p><strong>Paso 4:</strong> Una solución: x = ${-b} / ${2*a}.</p>`;
    } else {
        pasos += `<p><strong>Paso 4:</strong> No hay soluciones reales (discriminante negativo).</p>`;
    }
    return pasos;
}