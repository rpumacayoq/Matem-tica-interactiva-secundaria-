// Módulo de Saltos en la Recta Numérica (Enteros)
import { sound } from './sound.js';

export class IntegerNumberLine {
    constructor(containerId, onWin) {
        this.container = document.getElementById(containerId);
        this.onWin = onWin;
        
        // Estado del problema
        this.num1 = 0;
        this.num2 = 0;
        this.operation = 'add'; // 'add' o 'sub'
        this.targetAnswer = 0;
        
        // Estado del jugador
        this.userStart = null;
        this.userEnd = null;
        this.step = 'start'; // 'start' o 'end'

        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="module-card glass-panel">
                <div class="module-header">
                    <h2>↔️ Saltos en la Recta Numérica</h2>
                    <p class="module-subtitle">Aprende a sumar y restar números enteros visualizando los saltos en la recta.</p>
                </div>

                <div class="operation-display">
                    <span id="integer-op-text" class="equation-math">(-3) + 5 = ?</span>
                </div>

                <div class="instructions-banner" id="integer-instructions">
                    Fase 1: Haz clic en la recta para colocar el robot en el número inicial: <strong>-3</strong>
                </div>

                <div class="canvas-container" style="overflow-x: auto; min-height: 250px;">
                    <svg id="recta-svg" viewBox="0 0 800 240" width="100%" height="220" style="min-width: 600px;">
                        <defs>
                            <!-- Filtro de sombra para los nodos -->
                            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                                <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.3"/>
                            </filter>
                        </defs>
                        
                        <!-- Recta Numérica Base -->
                        <line x1="50" y1="150" x2="750" y2="150" stroke="#718096" stroke-width="4" stroke-linecap="round" />
                        
                        <!-- Flecha izquierda -->
                        <polygon points="50,150 65,142 65,158" fill="#718096" />
                        <!-- Flecha derecha -->
                        <polygon points="750,150 735,142 735,158" fill="#718096" />

                        <!-- Ticks y Números (Generados por JS) -->
                        <g id="recta-ticks"></g>
                        
                        <!-- Elementos Interactivos: Arcos y Puntos -->
                        <g id="recta-interactive">
                            <path id="jump-arrow" d="" fill="none" stroke="#3182ce" stroke-width="3" stroke-dasharray="6" marker-end="url(#arrowhead)" style="transition: d 0.5s ease;" />
                            
                            <!-- Avatar o Marcadores -->
                            <circle id="start-marker" cx="-100" cy="150" r="10" fill="#3182ce" filter="url(#shadow)" style="transition: cx 0.3s ease, cy 0.3s ease;" />
                            <circle id="end-marker" cx="-100" cy="150" r="10" fill="#e53e3e" filter="url(#shadow)" style="transition: cx 0.3s ease, cy 0.3s ease;" />
                            
                            <!-- Robot / Avatar gracioso -->
                            <g id="robot-avatar" transform="translate(-100, 100)" style="transition: transform 0.5s ease;">
                                <rect x="-15" y="-30" width="30" height="25" fill="#4299e1" rx="4" />
                                <circle cx="-6" cy="-18" r="3" fill="#fff" />
                                <circle cx="6" cy="-18" r="3" fill="#fff" />
                                <line x1="-15" y1="-10" x2="15" y2="-10" stroke="#2b6cb0" stroke-width="2" />
                                <rect x="-4" y="-5" width="8" height="10" fill="#2d3748" />
                                <circle cx="0" cy="-35" r="3" fill="#ecc94b" />
                                <line x1="0" y1="-30" x2="0" y2="-33" stroke="#cbd5e0" stroke-width="2" />
                            </g>
                        </g>

                        <!-- Definición del cabezal de flecha para el arco de salto -->
                        <defs>
                            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                                <polygon points="0,0 10,3.5 0,7" fill="#3182ce" />
                            </marker>
                            <marker id="arrowhead-red" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                                <polygon points="0,0 10,3.5 0,7" fill="#e53e3e" />
                            </marker>
                        </defs>
                    </svg>
                </div>

                <div class="control-panel">
                    <div class="flex-center" style="gap: 15px;">
                        <button id="btn-reset-recta" class="btn-action btn-danger">🗑️ Reiniciar Intento</button>
                        <button id="btn-verify-recta" class="btn-primary" disabled>Comprobar Respuesta</button>
                        <button id="btn-new-recta" class="btn-primary" style="display: none;">Siguiente Desafío ➔</button>
                    </div>
                    <div class="feedback-message" id="recta-feedback"></div>
                </div>
            </div>
        `;

        this.generateTicks();
        this.registerEvents();
        this.generateNewChallenge();
    }

    // Calcula la coordenada X de la SVG para un número dado entre -10 y 10
    getXCoord(value) {
        // La recta física va de x=80 a x=720 (ancho total 800)
        const minX = 80;
        const maxX = 720;
        const totalSteps = 20; // de -10 a 10
        const stepWidth = (maxX - minX) / totalSteps;
        return minX + (value + 10) * stepWidth;
    }

    generateTicks() {
        const ticksG = document.getElementById('recta-ticks');
        ticksG.innerHTML = '';

        for (let i = -10; i <= 10; i++) {
            const x = this.getXCoord(i);
            
            // Línea del Tick
            const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            tick.setAttribute('x1', x);
            tick.setAttribute('y1', '140');
            tick.setAttribute('x2', x);
            tick.setAttribute('y2', '160');
            tick.setAttribute('stroke', i === 0 ? '#4a5568' : '#a0aec0');
            tick.setAttribute('stroke-width', i === 0 ? '3' : '1.5');
            
            // Texto del Número
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x);
            text.setAttribute('y', '180');
            text.setAttribute('fill', i === 0 ? '#2d3748' : '#4a5568');
            text.setAttribute('font-size', '12px');
            text.setAttribute('font-weight', i === 0 ? 'bold' : 'normal');
            text.setAttribute('text-anchor', 'middle');
            text.textContent = i > 0 ? `+${i}` : `${i}`;

            // Zona invisible de clic amplia para facilitar interacción táctil/ratón
            const clickZone = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
            clickZone.setAttribute('x', x - 15);
            clickZone.setAttribute('y', '120');
            clickZone.setAttribute('width', '30');
            clickZone.setAttribute('height', '70');
            clickZone.setAttribute('fill', 'transparent');
            clickZone.setAttribute('cursor', 'pointer');
            clickZone.addEventListener('click', () => this.handleTickClick(i));

            // Efecto Hover visual
            clickZone.addEventListener('mouseover', () => {
                tick.setAttribute('stroke', '#3182ce');
                tick.setAttribute('stroke-width', '3');
            });
            clickZone.addEventListener('mouseout', () => {
                tick.setAttribute('stroke', i === 0 ? '#4a5568' : '#a0aec0');
                tick.setAttribute('stroke-width', i === 0 ? '3' : '1.5');
            });

            ticksG.appendChild(tick);
            ticksG.appendChild(text);
            ticksG.appendChild(clickZone);
        }
    }

    registerEvents() {
        document.getElementById('btn-reset-recta').addEventListener('click', () => {
            sound.playClick();
            this.resetInteraction();
        });

        document.getElementById('btn-verify-recta').addEventListener('click', () => {
            sound.playClick();
            this.verifyAnswer();
        });

        document.getElementById('btn-new-recta').addEventListener('click', () => {
            sound.playClick();
            this.generateNewChallenge();
        });
    }

    generateNewChallenge() {
        // Generar un reto de tipo: num1 + num2 o num1 - num2
        // Asegurándose de que tanto num1, num2 como el resultado estén entre -10 y 10.
        let ok = false;
        while (!ok) {
            this.num1 = Math.floor(Math.random() * 17) - 8; // -8 a 8
            this.operation = Math.random() < 0.5 ? 'add' : 'sub';
            
            if (this.operation === 'add') {
                this.num2 = Math.floor(Math.random() * 10) + 1; // 1 a 10 (positivo)
                this.targetAnswer = this.num1 + this.num2;
            } else {
                this.num2 = Math.floor(Math.random() * 10) + 1; // 1 a 10 (será restado)
                this.targetAnswer = this.num1 - this.num2;
            }

            if (this.targetAnswer >= -10 && this.targetAnswer <= 10) {
                ok = true;
            }
        }

        // Actualizar visualización
        const opText = document.getElementById('integer-op-text');
        const sign = this.operation === 'add' ? '+' : '−';
        
        // Escribir el reto de forma clara, ej: (-3) + (+5) o (+2) - (+6)
        const formatNum = (val) => val < 0 ? `(${val})` : `(+${val})`;
        opText.innerHTML = `${formatNum(this.num1)} ${sign} ${this.num2} = ?`;

        this.resetInteraction();

        document.getElementById('btn-new-recta').style.display = 'none';
        document.getElementById('btn-verify-recta').style.display = 'inline-block';
        
        const feedback = document.getElementById('recta-feedback');
        feedback.innerText = "";
        feedback.className = "feedback-message";
    }

    resetInteraction() {
        this.userStart = null;
        this.userEnd = null;
        this.step = 'start';

        // Ocultar marcadores y robot
        document.getElementById('start-marker').setAttribute('cx', '-100');
        document.getElementById('end-marker').setAttribute('cx', '-100');
        document.getElementById('robot-avatar').setAttribute('transform', 'translate(-100, 100)');
        document.getElementById('jump-arrow').setAttribute('d', '');

        document.getElementById('btn-verify-recta').disabled = true;

        const instruction = document.getElementById('integer-instructions');
        instruction.innerHTML = `Fase 1: Haz clic en la recta para colocar el robot en el número inicial: <strong>${this.num1}</strong>`;
    }

    handleTickClick(value) {
        sound.playClick();
        
        if (this.step === 'start') {
            // Posicionar punto de partida
            this.userStart = value;
            const x = this.getXCoord(value);
            
            // Mover marcador de inicio y robot
            document.getElementById('start-marker').setAttribute('cx', x);
            document.getElementById('start-marker').setAttribute('cy', '150');
            
            const avatar = document.getElementById('robot-avatar');
            avatar.setAttribute('transform', `translate(${x}, 145)`);

            // Cambiar fase
            this.step = 'end';
            const instruction = document.getElementById('integer-instructions');
            
            const actionText = this.operation === 'add' ? 'sumar (avanzar a la derecha)' : 'restar (retroceder a la izquierda)';
            instruction.innerHTML = `Fase 2: Ahora haz clic en el resultado final tras <strong>${actionText} ${this.num2} unidades</strong>.`;

        } else if (this.step === 'end') {
            // Posicionar punto final
            this.userEnd = value;
            const xEnd = this.getXCoord(value);
            
            document.getElementById('end-marker').setAttribute('cx', xEnd);
            document.getElementById('end-marker').setAttribute('cy', '150');

            // Dibujar arco de salto
            const xStart = this.getXCoord(this.userStart);
            const midX = (xStart + xEnd) / 2;
            // Altura del arco depende de la distancia recorrida
            const dist = Math.abs(xEnd - xStart);
            const height = Math.min(100, dist * 0.4);
            const yArc = 150 - height;

            const pathD = `M ${xStart} 145 Q ${midX} ${yArc} ${xEnd} 145`;
            const arrow = document.getElementById('jump-arrow');
            arrow.setAttribute('d', pathD);
            
            // Colorear flecha según dirección
            const isRight = (xEnd >= xStart);
            arrow.setAttribute('stroke', isRight ? '#3182ce' : '#e53e3e');
            arrow.setAttribute('marker-end', isRight ? 'url(#arrowhead)' : 'url(#arrowhead-red)');

            // Habilitar comprobación
            document.getElementById('btn-verify-recta').disabled = false;
        }
    }

    verifyAnswer() {
        const feedback = document.getElementById('recta-feedback');
        
        // Validar primero si el inicio es correcto
        if (this.userStart !== this.num1) {
            sound.playFailure();
            feedback.innerText = `¡Cuidado! El punto de partida de la operación debe ser ${this.num1}, pero colocaste al robot en ${this.userStart}.`;
            feedback.className = "feedback-message error";
            return;
        }

        // Validar si el final es el correcto
        if (this.userEnd === this.targetAnswer) {
            sound.playSuccess();
            
            const signText = this.operation === 'add' ? 'derecha' : 'izquierda';
            feedback.innerHTML = `<strong>¡Correcto!</strong> Partimos de ${this.num1}, nos movemos ${this.num2} unidades hacia la ${signText} y llegamos a <strong>${this.targetAnswer}</strong>.`;
            feedback.className = "feedback-message success";
            
            document.getElementById('btn-verify-recta').style.display = 'none';
            document.getElementById('btn-new-recta').style.display = 'inline-block';
            
            if (this.onWin) {
                this.onWin(10); // Sumar 10 XP
            }
        } else {
            sound.playFailure();
            const unitsDiff = Math.abs(this.userEnd - this.userStart);
            const direction = this.userEnd > this.userStart ? 'derecha' : 'izquierda';
            
            feedback.innerHTML = `<strong>¡Incorrecto!</strong> Has saltado ${unitsDiff} unidades hacia la ${direction} (llegando a ${this.userEnd}). Revisa la operación: debes hacer un salto de <strong>${this.num2} unidades</strong>.`;
            feedback.className = "feedback-message error";
        }
    }
}
