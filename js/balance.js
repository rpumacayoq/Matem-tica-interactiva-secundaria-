// Módulo de la Balanza de Ecuaciones (Álgebra)
import { sound } from './sound.js';

export class BalanceSimulator {
    constructor(containerId, onWin) {
        this.container = document.getElementById(containerId);
        this.onWin = onWin;
        this.currentEquation = null;
        
        // Estado actual de la balanza
        this.leftX = 0;
        this.leftUnits = 0;
        this.rightX = 0;
        this.rightUnits = 0;
        
        // Solución esperada
        this.targetXValue = 0;
        
        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="module-card glass-panel">
                <div class="module-header">
                    <h2>⚖️ La Balanza de Ecuaciones</h2>
                    <p class="module-subtitle">Aplica la misma operación en ambos lados para despejar la incógnita <span class="math-x">x</span>.</p>
                </div>
                
                <div class="equation-display">
                    <span id="equation-text" class="equation-math">2x + 3 = 7</span>
                </div>

                <div class="canvas-container">
                    <svg id="balance-svg" viewBox="0 0 800 400" width="100%" height="100%">
                        <!-- Base y Soporte -->
                        <rect x="390" y="300" width="20" height="80" fill="#4a5568" rx="5" />
                        <polygon points="360,380 440,380 420,350 380,350" fill="#2d3748" />
                        
                        <!-- Fulcro (Punto de apoyo) -->
                        <polygon points="380,300 420,300 400,270" fill="#718096" />
                        
                        <!-- Grupo Balanza (Se inclina) -->
                        <g id="balance-beam-group" style="transform-origin: 400px 270px; transition: transform 0.5s ease;">
                            <!-- Barra -->
                            <line x1="150" y1="270" x2="650" y2="270" stroke="#718096" stroke-width="8" stroke-linecap="round" />
                            
                            <!-- Cuerdas Platillo Izquierdo -->
                            <line x1="200" y1="270" x2="140" y2="350" stroke="#a0aec0" stroke-width="2" />
                            <line x1="200" y1="270" x2="260" y2="350" stroke="#a0aec0" stroke-width="2" />
                            <!-- Platillo Izquierdo -->
                            <path d="M 130 350 Q 200 370 270 350 Z" fill="#4a5568" stroke="#cbd5e0" stroke-width="2" />
                            
                            <!-- Cuerdas Platillo Derecho -->
                            <line x1="600" y1="270" x2="540" y2="350" stroke="#a0aec0" stroke-width="2" />
                            <line x1="600" y1="270" x2="660" y2="350" stroke="#a0aec0" stroke-width="2" />
                            <!-- Platillo Derecho -->
                            <path d="M 530 350 Q 600 370 670 350 Z" fill="#4a5568" stroke="#cbd5e0" stroke-width="2" />
                            
                            <!-- Contenedores de elementos en platillos -->
                            <g id="left-elements"></g>
                            <g id="right-elements"></g>
                        </g>
                    </svg>
                </div>

                <div class="control-panel">
                    <div class="operations-grid">
                        <button id="btn-sub-1" class="btn-action btn-danger">➖ Restar 1 esfera</button>
                        <button id="btn-add-1" class="btn-action btn-success">➕ Sumar 1 esfera</button>
                        <button id="btn-div-2" class="btn-action btn-purple">➗ Dividir entre 2</button>
                        <button id="btn-div-3" class="btn-action btn-purple">➗ Dividir entre 3</button>
                    </div>
                    
                    <div class="feedback-message" id="balance-feedback"></div>
                    
                    <div class="nav-controls">
                        <button id="btn-new-eq" class="btn-primary">Siguiente Ecuación ➔</button>
                    </div>
                </div>
            </div>
        `;

        this.registerEvents();
        this.generateNewEquation();
    }

    registerEvents() {
        document.getElementById('btn-add-1').addEventListener('click', () => {
            sound.playClick();
            this.applyOperation('add', 1);
        });
        document.getElementById('btn-sub-1').addEventListener('click', () => {
            sound.playClick();
            this.applyOperation('sub', 1);
        });
        document.getElementById('btn-div-2').addEventListener('click', () => {
            sound.playClick();
            this.applyOperation('div', 2);
        });
        document.getElementById('btn-div-3').addEventListener('click', () => {
            sound.playClick();
            this.applyOperation('div', 3);
        });
        document.getElementById('btn-new-eq').addEventListener('click', () => {
            sound.playClick();
            this.generateNewEquation();
        });
    }

    generateNewEquation() {
        // Generar una ecuación ax + b = c que tenga soluciones enteras positivas
        // y con números pequeños para que quepan en la balanza.
        const types = [1, 2, 3]; // 1: x+b=c, 2: ax=c, 3: ax+b=c
        const type = types[Math.floor(Math.random() * types.length)];
        
        let a = 1, b = 0, c = 0;
        this.targetXValue = Math.floor(Math.random() * 4) + 2; // X estará entre 2 y 5

        if (type === 1) {
            a = 1;
            b = Math.floor(Math.random() * 5) + 1; // b entre 1 y 5
            c = this.targetXValue + b;
        } else if (type === 2) {
            a = Math.random() < 0.5 ? 2 : 3; // a es 2 o 3
            b = 0;
            c = a * this.targetXValue;
        } else {
            a = Math.random() < 0.5 ? 2 : 3;
            b = Math.floor(Math.random() * 3) + 1; // b entre 1 y 3
            c = a * this.targetXValue + b;
        }

        this.leftX = a;
        this.leftUnits = b;
        this.rightX = 0;
        this.rightUnits = c;

        this.updateUI();
        
        const feedback = document.getElementById('balance-feedback');
        feedback.innerText = "¡Encuentra el valor de x simplificando ambos lados!";
        feedback.className = "feedback-message";
        
        document.getElementById('btn-new-eq').style.display = 'none';
        
        // Habilitar botones
        this.setButtonsState(true);
    }

    setButtonsState(enabled) {
        document.getElementById('btn-add-1').disabled = !enabled;
        document.getElementById('btn-sub-1').disabled = !enabled;
        document.getElementById('btn-div-2').disabled = !enabled;
        document.getElementById('btn-div-3').disabled = !enabled;
    }

    applyOperation(op, value) {
        let success = false;
        let msg = "";

        if (op === 'add') {
            this.leftUnits += value;
            this.rightUnits += value;
            success = true;
            msg = `Sumamos ${value} a ambos lados.`;
        } else if (op === 'sub') {
            if (this.leftUnits >= value && this.rightUnits >= value) {
                this.leftUnits -= value;
                this.rightUnits -= value;
                success = true;
                msg = `Restamos ${value} de ambos lados.`;
            } else {
                success = false;
                msg = "No puedes restar esferas si no hay suficientes en ambos lados.";
                sound.playFailure();
            }
        } else if (op === 'div') {
            // Dividir tanto las x como las unidades
            if (this.leftX % value === 0 && this.leftUnits % value === 0 && 
                this.rightX % value === 0 && this.rightUnits % value === 0) {
                
                this.leftX = this.leftX / value;
                this.leftUnits = this.leftUnits / value;
                this.rightX = this.rightX / value;
                this.rightUnits = this.rightUnits / value;
                success = true;
                msg = `Dividimos ambos lados entre ${value}.`;
            } else {
                success = false;
                msg = `No se puede dividir exactamente todos los elementos de la ecuación entre ${value}.`;
                sound.playFailure();
            }
        }

        if (success) {
            this.updateUI();
            this.checkResolution();
            
            const feedback = document.getElementById('balance-feedback');
            feedback.innerText = msg;
            feedback.className = "feedback-message info";
        } else {
            const feedback = document.getElementById('balance-feedback');
            feedback.innerText = msg;
            feedback.className = "feedback-message error";
        }
    }

    updateUI() {
        // Actualizar texto
        const eqText = document.getElementById('equation-text');
        
        const buildSideText = (xCount, unitCount) => {
            const parts = [];
            if (xCount > 0) parts.push(`${xCount === 1 ? '' : xCount}x`);
            if (unitCount > 0) parts.push(`${unitCount}`);
            return parts.join(' + ') || '0';
        };

        const leftStr = buildSideText(this.leftX, this.leftUnits);
        const rightStr = buildSideText(this.rightX, this.rightUnits);
        eqText.innerText = `${leftStr} = ${rightStr}`;

        // Dibujar elementos en SVG
        this.renderElements();
        
        // Inclinar balanza si los pesos no están balanceados matemáticamente (para efecto visual)
        // Aunque las operaciones matemáticas válidas siempre mantienen el balance general.
        // Pero para hacer el juego divertido, si el usuario intenta trucos y no hay balance,
        // o si queremos animar una oscilación cuando hay cambios, lo hacemos.
        const totalWeightLeft = this.leftX * this.targetXValue + this.leftUnits;
        const totalWeightRight = this.rightX * this.targetXValue + this.rightUnits;
        
        const beam = document.getElementById('balance-beam-group');
        if (totalWeightLeft === totalWeightRight) {
            beam.style.transform = 'rotate(0deg)';
        } else if (totalWeightLeft < totalWeightRight) {
            beam.style.transform = 'rotate(8deg)';
        } else {
            beam.style.transform = 'rotate(-8deg)';
        }
    }

    renderElements() {
        const leftG = document.getElementById('left-elements');
        const rightG = document.getElementById('right-elements');
        
        leftG.innerHTML = '';
        rightG.innerHTML = '';

        // Posiciones centrales para platillos (eje de oscilación de platillos)
        // Platillo izquierdo: centro en x = 200, y = 350
        // Platillo derecho: centro en x = 600, y = 350

        // Dibujar X en platillo izquierdo
        for (let i = 0; i < this.leftX; i++) {
            // Posicionar cajas X ordenadamente
            const xOffset = 200 - (this.leftX * 25) / 2 + i * 28;
            leftG.appendChild(this.createXBox(xOffset, 310));
        }

        // Dibujar unidades en platillo izquierdo
        // Apilar esferas doradas en filas
        const startXLeft = 200;
        for (let i = 0; i < this.leftUnits; i++) {
            const row = Math.floor(i / 5);
            const col = i % 5;
            const x = startXLeft - 24 + col * 12;
            const y = 340 - row * 12;
            leftG.appendChild(this.createUnitSphere(x, y));
        }

        // Dibujar X en platillo derecho (generalmente 0 en nuestro juego, pero por consistencia)
        for (let i = 0; i < this.rightX; i++) {
            const xOffset = 600 - (this.rightX * 25) / 2 + i * 28;
            rightG.appendChild(this.createXBox(xOffset, 310));
        }

        // Dibujar unidades en platillo derecho
        const startXRight = 600;
        for (let i = 0; i < this.rightUnits; i++) {
            const row = Math.floor(i / 6);
            const col = i % 6;
            const x = startXRight - 30 + col * 12;
            const y = 340 - row * 12;
            rightG.appendChild(this.createUnitSphere(x, y));
        }
    }

    createXBox(x, y) {
        // Caja verde con etiqueta "X"
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x);
        rect.setAttribute('y', y);
        rect.setAttribute('width', '24');
        rect.setAttribute('height', '32');
        rect.setAttribute('fill', 'url(#grad-x-box)');
        rect.setAttribute('stroke', '#48bb78');
        rect.setAttribute('stroke-width', '2');
        rect.setAttribute('rx', '4');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x + 12);
        text.setAttribute('y', y + 21);
        text.setAttribute('fill', '#ffffff');
        text.setAttribute('font-size', '14px');
        text.setAttribute('font-weight', 'bold');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = 'x';

        group.appendChild(rect);
        group.appendChild(text);
        return group;
    }

    createUnitSphere(x, y) {
        // Esfera dorada
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', x);
        circle.setAttribute('cy', y);
        circle.setAttribute('r', '6');
        circle.setAttribute('fill', 'url(#grad-unit-sphere)');
        circle.setAttribute('stroke', '#ecc94b');
        circle.setAttribute('stroke-width', '1');
        return circle;
    }

    checkResolution() {
        // La ecuación se resuelve si un lado tiene exactamente 1 x (y 0 unidades)
        // y el otro lado tiene 0 x y unidades que coinciden con el valor esperado.
        const isSolved = (this.leftX === 1 && this.leftUnits === 0 && this.rightX === 0 && this.rightUnits === this.targetXValue) ||
                         (this.rightX === 1 && this.rightUnits === 0 && this.leftX === 0 && this.leftUnits === this.targetXValue);

        if (isSolved) {
            sound.playSuccess();
            const feedback = document.getElementById('balance-feedback');
            feedback.innerText = `¡Excelente! Has resuelto la ecuación: x = ${this.targetXValue}`;
            feedback.className = "feedback-message success";
            
            document.getElementById('btn-new-eq').style.display = 'inline-block';
            this.setButtonsState(false);
            
            if (this.onWin) {
                this.onWin(15); // Suma 15 puntos de XP
            }
        }
    }
}
