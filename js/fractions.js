// Módulo del Laboratorio de Fracciones (Fracciones y Decimales)
import { sound } from './sound.js';

export class FractionExplorer {
    constructor(containerId, onWin) {
        this.container = document.getElementById(containerId);
        this.onWin = onWin;
        
        // Estado del Explorador
        this.explorerNum = 3;
        this.explorerDen = 4;
        
        // Estado del Desafío
        this.challengeLeftNum = 1;
        this.challengeLeftDen = 2;
        this.challengeRightNum = 2;
        this.challengeRightDen = 3;
        
        this.activeSubTab = 'explore'; // 'explore' o 'challenge'
        
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="module-card glass-panel">
                <div class="module-header">
                    <h2>🍕 Laboratorio de Fracciones</h2>
                    <p class="module-subtitle">Explora visualmente las fracciones y ponte a prueba comparando tamaños.</p>
                </div>

                <!-- Sub-navegación interna -->
                <div class="sub-tabs">
                    <button id="subtab-explore" class="subtab-btn active">🧪 Explorador Visual</button>
                    <button id="subtab-challenge" class="subtab-btn">🏆 Reto de Comparación</button>
                </div>

                <!-- VISTA 1: EXPLORADOR -->
                <div id="fraction-explore-view" class="sub-view-content">
                    <div class="explorer-grid">
                        <div class="explorer-visuals">
                            <!-- Pizza (Círculo) -->
                            <div class="visual-card">
                                <h3>Gráfico Circular</h3>
                                <svg id="pizza-svg" viewBox="0 0 200 200" width="160" height="160"></svg>
                            </div>
                            
                            <!-- Barra (Rectángulo) -->
                            <div class="visual-card">
                                <h3>Gráfico de Barra</h3>
                                <svg id="bar-svg" viewBox="0 0 300 80" width="100%" height="70"></svg>
                            </div>
                        </div>

                        <div class="explorer-controls">
                            <div class="sliders-container">
                                <div class="slider-group">
                                    <label>Numerador (partes pintadas): <strong id="val-num">3</strong></label>
                                    <input type="range" id="slide-num" min="1" max="12" value="3" class="slider-math" />
                                </div>
                                <div class="slider-group">
                                    <label>Denominador (partes totales): <strong id="val-den">4</strong></label>
                                    <input type="range" id="slide-den" min="1" max="12" value="4" class="slider-math" />
                                </div>
                            </div>

                            <div class="stats-panel">
                                <div class="stat-box">
                                    <span class="stat-label">Fracción</span>
                                    <span id="stat-fraction" class="stat-val math-frac"><sup>3</sup>/<sub>4</sub></span>
                                </div>
                                <div class="stat-box">
                                    <span class="stat-label">Decimal</span>
                                    <span id="stat-decimal" class="stat-val">0.750</span>
                                </div>
                                <div class="stat-box">
                                    <span class="stat-label">Porcentaje</span>
                                    <span id="stat-percentage" class="stat-val">75.0%</span>
                                </div>
                            </div>
                            
                            <div class="equivalents-panel">
                                <h4>Fracciones Equivalentes en el rango 1-12:</h4>
                                <div id="equivalents-list" class="badge-list"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- VISTA 2: RETO DE COMPARACIÓN -->
                <div id="fraction-challenge-view" class="sub-view-content" style="display: none;">
                    <div class="challenge-comparison-container">
                        <div class="challenge-fraction-card">
                            <svg id="chal-left-pizza" viewBox="0 0 200 200" width="130" height="130"></svg>
                            <div class="math-frac font-large" id="chal-left-text"><sup>1</sup>/<sub>2</sub></div>
                        </div>

                        <div class="comparison-symbol-zone">
                            <div id="comparison-selected-symbol" class="symbol-box">?</div>
                        </div>

                        <div class="challenge-fraction-card">
                            <svg id="chal-right-pizza" viewBox="0 0 200 200" width="130" height="130"></svg>
                            <div class="math-frac font-large" id="chal-right-text"><sup>2</sup>/<sub>3</sub></div>
                        </div>
                    </div>

                    <div class="comparison-options">
                        <button class="btn-comparison-opt" data-sym="<">◀ Menor que (&lt;)</button>
                        <button class="btn-comparison-opt" data-sym="=">⬟ Igual (=)</button>
                        <button class="btn-comparison-opt" data-sym=">">▶ Mayor que (&gt;)</button>
                    </div>

                    <div class="feedback-message" id="fractions-feedback"></div>

                    <div class="nav-controls flex-center">
                        <button id="btn-new-fraction-challenge" class="btn-primary" style="display: none;">Siguiente Desafío ➔</button>
                    </div>
                </div>
            </div>
        `;

        this.registerEvents();
        this.updateExplorerUI();
    }

    registerEvents() {
        // Navegación de pestañas internas
        document.getElementById('subtab-explore').addEventListener('click', (e) => {
            sound.playClick();
            this.switchSubTab('explore');
        });
        document.getElementById('subtab-challenge').addEventListener('click', (e) => {
            sound.playClick();
            this.switchSubTab('challenge');
        });

        // Sliders
        const slideNum = document.getElementById('slide-num');
        const slideDen = document.getElementById('slide-den');

        slideNum.addEventListener('input', (e) => {
            this.explorerNum = parseInt(e.target.value);
            this.updateExplorerUI();
        });

        slideDen.addEventListener('input', (e) => {
            this.explorerDen = parseInt(e.target.value);
            // Evitar que numerador sea mayor que denominador para mantener fracciones propias/impropias razonables (limitar a propia por claridad visual escolar inicial)
            if (this.explorerNum > this.explorerDen) {
                this.explorerNum = this.explorerDen;
                slideNum.value = this.explorerNum;
            }
            slideNum.max = this.explorerDen;
            this.updateExplorerUI();
        });

        // Botones de comparación
        const compOpts = document.querySelectorAll('.btn-comparison-opt');
        compOpts.forEach(btn => {
            btn.addEventListener('click', (e) => {
                sound.playClick();
                const symbol = e.currentTarget.getAttribute('data-sym');
                this.checkComparison(symbol);
            });
        });

        document.getElementById('btn-new-fraction-challenge').addEventListener('click', () => {
            sound.playClick();
            this.generateNewChallenge();
        });
    }

    switchSubTab(tab) {
        this.activeSubTab = tab;
        const btnExplore = document.getElementById('subtab-explore');
        const btnChallenge = document.getElementById('subtab-challenge');
        const viewExplore = document.getElementById('fraction-explore-view');
        const viewChallenge = document.getElementById('fraction-challenge-view');

        if (tab === 'explore') {
            btnExplore.classList.add('active');
            btnChallenge.classList.remove('active');
            viewExplore.style.display = 'block';
            viewChallenge.style.display = 'none';
            this.updateExplorerUI();
        } else {
            btnExplore.classList.remove('active');
            btnChallenge.classList.add('active');
            viewExplore.style.display = 'none';
            viewChallenge.style.display = 'block';
            this.generateNewChallenge();
        }
    }

    // --- Lógica del Explorador ---

    updateExplorerUI() {
        document.getElementById('val-num').innerText = this.explorerNum;
        document.getElementById('val-den').innerText = this.explorerDen;
        
        document.getElementById('stat-fraction').innerHTML = `<sup>${this.explorerNum}</sup>/<sub>${this.explorerDen}</sub>`;
        
        const decimal = this.explorerNum / this.explorerDen;
        document.getElementById('stat-decimal').innerText = decimal.toFixed(3);
        document.getElementById('stat-percentage').innerText = `${(decimal * 100).toFixed(1)}%`;

        this.renderPizza('pizza-svg', this.explorerNum, this.explorerDen, '#4299e1');
        this.renderBar('bar-svg', this.explorerNum, this.explorerDen, '#4299e1');
        this.renderEquivalents();
    }

    renderPizza(svgId, num, den, fillColor) {
        const svg = document.getElementById(svgId);
        svg.innerHTML = '';

        const cx = 100;
        const cy = 100;
        const r = 80;

        // Dibujar el círculo fondo
        const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bgCircle.setAttribute('cx', cx);
        bgCircle.setAttribute('cy', cy);
        bgCircle.setAttribute('r', r);
        bgCircle.setAttribute('fill', '#edf2f7');
        bgCircle.setAttribute('stroke', '#e2e8f0');
        bgCircle.setAttribute('stroke-width', '2');
        svg.appendChild(bgCircle);

        // Si es 1/1, pintar círculo entero
        if (num === den) {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', cx);
            circle.setAttribute('cy', cy);
            circle.setAttribute('r', r);
            circle.setAttribute('fill', fillColor);
            circle.setAttribute('stroke', '#2b6cb0');
            circle.setAttribute('stroke-width', '2');
            svg.appendChild(circle);
        } else {
            // Dibujar rebanadas pintadas
            const angleStep = (2 * Math.PI) / den;
            // Para que empiece arriba en vertical (-PI/2)
            const startOffset = -Math.PI / 2;

            for (let i = 0; i < den; i++) {
                const startAngle = startOffset + i * angleStep;
                const endAngle = startOffset + (i + 1) * angleStep;

                const x1 = cx + r * Math.cos(startAngle);
                const y1 = cy + r * Math.sin(startAngle);
                const x2 = cx + r * Math.cos(endAngle);
                const y2 = cy + r * Math.sin(endAngle);

                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                // Si i < num pintamos con color, de lo contrario transparente con borde
                const isPainted = i < num;
                path.setAttribute('fill', isPainted ? fillColor : 'transparent');
                path.setAttribute('stroke', '#4a5568');
                path.setAttribute('stroke-width', '1.5');

                const largeArc = angleStep > Math.PI ? 1 : 0;
                path.setAttribute('d', `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`);
                svg.appendChild(path);
            }
        }
    }

    renderBar(svgId, num, den, fillColor) {
        const svg = document.getElementById(svgId);
        svg.innerHTML = '';

        const width = 280;
        const height = 50;
        const startX = 10;
        const startY = 10;
        
        // Rectángulo fondo
        const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bgRect.setAttribute('x', startX);
        bgRect.setAttribute('y', startY);
        bgRect.setAttribute('width', width);
        bgRect.setAttribute('height', height);
        bgRect.setAttribute('fill', '#edf2f7');
        bgRect.setAttribute('stroke', '#cbd5e0');
        bgRect.setAttribute('stroke-width', '2');
        bgRect.setAttribute('rx', '4');
        svg.appendChild(bgRect);

        const colWidth = width / den;

        // Pintar las partes correspondientes
        for (let i = 0; i < den; i++) {
            const rx = startX + i * colWidth;
            const block = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            block.setAttribute('x', rx);
            block.setAttribute('y', startY);
            block.setAttribute('width', colWidth);
            block.setAttribute('height', height);
            
            const isPainted = i < num;
            block.setAttribute('fill', isPainted ? fillColor : 'transparent');
            block.setAttribute('stroke', '#4a5568');
            block.setAttribute('stroke-width', '1.5');
            svg.appendChild(block);
        }
    }

    renderEquivalents() {
        const listDiv = document.getElementById('equivalents-list');
        listDiv.innerHTML = '';

        const equivalents = [];
        const currentVal = this.explorerNum / this.explorerDen;

        for (let d = 1; d <= 12; d++) {
            if (d === this.explorerDen) continue;
            for (let n = 1; n <= d; n++) {
                if (Math.abs(n / d - currentVal) < 0.0001) {
                    equivalents.push(`${n}/${d}`);
                }
            }
        }

        if (equivalents.length === 0) {
            listDiv.innerHTML = '<span class="no-eq-msg">No hay equivalencias simples (1-12)</span>';
        } else {
            equivalents.forEach(eq => {
                const badge = document.createElement('span');
                badge.className = 'math-badge';
                badge.innerText = eq;
                listDiv.appendChild(badge);
            });
        }
    }

    // --- Lógica de Desafío de Comparación ---

    generateNewChallenge() {
        let equalValue = false;
        
        // Generar dos fracciones aleatorias distintas
        while (true) {
            this.challengeLeftDen = Math.floor(Math.random() * 8) + 2; // 2 a 9
            this.challengeLeftNum = Math.floor(Math.random() * (this.challengeLeftDen - 1)) + 1; // propia
            
            this.challengeRightDen = Math.floor(Math.random() * 8) + 2; // 2 a 9
            this.challengeRightNum = Math.floor(Math.random() * (this.challengeRightDen - 1)) + 1; // propia

            // Evitar que sean exactamente el mismo texto de fracción para forzar comparación
            if (this.challengeLeftNum === this.challengeRightNum && this.challengeLeftDen === this.challengeRightDen) {
                continue;
            }
            break;
        }

        // Renderizar pizzas
        this.renderPizza('chal-left-pizza', this.challengeLeftNum, this.challengeLeftDen, '#805ad5');
        this.renderPizza('chal-right-pizza', this.challengeRightNum, this.challengeRightDen, '#319795');

        // Textos
        document.getElementById('chal-left-text').innerHTML = `<sup>${this.challengeLeftNum}</sup>/<sub>${this.challengeLeftDen}</sub>`;
        document.getElementById('chal-right-text').innerHTML = `<sup>${this.challengeRightNum}</sup>/<sub>${this.challengeRightDen}</sub>`;

        // Resetear caja de símbolo seleccionado
        const symbolBox = document.getElementById('comparison-selected-symbol');
        symbolBox.innerText = '?';
        symbolBox.className = 'symbol-box';

        document.getElementById('btn-new-fraction-challenge').style.display = 'none';
        
        // Habilitar botones de opción
        const buttons = document.querySelectorAll('.btn-comparison-opt');
        buttons.forEach(btn => btn.disabled = false);

        const feedback = document.getElementById('fractions-feedback');
        feedback.innerText = "Observa los gráficos y selecciona el símbolo de comparación correcto.";
        feedback.className = "feedback-message";
    }

    checkComparison(symbol) {
        const valLeft = this.challengeLeftNum / this.challengeLeftDen;
        const valRight = this.challengeRightNum / this.challengeRightDen;
        
        let isCorrect = false;
        if (symbol === '<' && valLeft < valRight) isCorrect = true;
        if (symbol === '=' && Math.abs(valLeft - valRight) < 0.0001) isCorrect = true;
        if (symbol === '>' && valLeft > valRight) isCorrect = true;

        const symbolBox = document.getElementById('comparison-selected-symbol');
        symbolBox.innerText = symbol;

        const feedback = document.getElementById('fractions-feedback');
        
        const floatLeft = valLeft.toFixed(3);
        const floatRight = valRight.toFixed(3);

        const fractionStringLeft = `${this.challengeLeftNum}/${this.challengeLeftDen}`;
        const fractionStringRight = `${this.challengeRightNum}/${this.challengeRightDen}`;

        // Deshabilitar botones de opción
        const buttons = document.querySelectorAll('.btn-comparison-opt');
        buttons.forEach(btn => btn.disabled = true);

        if (isCorrect) {
            sound.playSuccess();
            symbolBox.classList.add('correct');
            feedback.innerHTML = `<strong>¡Excelente trabajo!</strong> ${fractionStringLeft} es ${symbol === '<' ? 'menor que' : symbol === '>' ? 'mayor que' : 'igual a'} ${fractionStringRight}.<br><small>(${floatLeft} ${symbol} ${floatRight})</small>`;
            feedback.className = "feedback-message success";
            
            document.getElementById('btn-new-fraction-challenge').style.display = 'inline-block';
            
            if (this.onWin) {
                this.onWin(12); // Sumar 12 XP
            }
        } else {
            sound.playFailure();
            symbolBox.classList.add('incorrect');
            
            const correctSymbol = valLeft < valRight ? '<' : Math.abs(valLeft - valRight) < 0.0001 ? '=' : '>';
            feedback.innerHTML = `<strong>¡Incorrecto!</strong> La respuesta correcta es <strong>${correctSymbol}</strong>.<br>${fractionStringLeft} (${floatLeft}) es ${correctSymbol === '<' ? 'menor' : correctSymbol === '>' ? 'mayor' : 'igual'} que ${fractionStringRight} (${floatRight}).`;
            feedback.className = "feedback-message error";
            
            document.getElementById('btn-new-fraction-challenge').style.display = 'inline-block';
        }
    }
}
