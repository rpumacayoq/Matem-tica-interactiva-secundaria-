// Módulo de Constructor de Áreas (Geometría)
import { sound } from './sound.js';

export class GeometryArea {
    constructor(containerId, onWin) {
        this.container = document.getElementById(containerId);
        this.onWin = onWin;
        
        // Estado del módulo
        this.currentShapeType = 'rectangle'; // 'rectangle', 'triangle', 'parallelogram'
        
        // Reto actual
        this.targetArea = 0;
        
        // Posición de los vértices (en coordenadas de rejilla de 0 a 20 en X, 0 a 12 en Y)
        // 1 unidad de rejilla = 25 píxeles en el SVG
        this.gridSize = 25;
        
        this.points = {
            // Rectángulo: P1 fijo abajo izquierda (3, 9), P2 móvil arriba derecha
            rectangle: {
                fixed: { x: 3, y: 9 },
                moving: { x: 9, y: 4 }
            },
            // Triángulo: P1 fijo abajo izquierda (3, 9), P2 móvil abajo derecha, P3 móvil altura/ápice
            triangle: {
                fixed: { x: 3, y: 9 },
                baseRight: { x: 11, y: 9 },
                apex: { x: 7, y: 3 }
            },
            // Paralelogramo: P1 fijo abajo izq (3, 9), P2 móvil abajo der, P3 móvil superior izq. 
            // El superior der se calcula automáticamente.
            parallelogram: {
                fixed: { x: 3, y: 9 },
                baseRight: { x: 10, y: 9 },
                topLeft: { x: 6, y: 4 }
            }
        };

        // Arrastre activo
        this.draggedHandle = null;

        this.init();
    }

    init() {
        this.container.innerHTML = `
            <div class="module-card glass-panel">
                <div class="module-header">
                    <h2>📐 Constructor de Áreas</h2>
                    <p class="module-subtitle">Arrastra los vértices en la cuadrícula para construir figuras de un área determinada.</p>
                </div>

                <div class="shape-selector">
                    <button class="shape-btn active" data-shape="rectangle">█ Rectángulo</button>
                    <button class="shape-btn" data-shape="triangle">▲ Triángulo</button>
                    <button class="shape-btn" data-shape="parallelogram">▰ Paralelogramo</button>
                </div>

                <div class="geometry-layout">
                    <!-- Cuadrícula SVG -->
                    <div class="canvas-container" style="position: relative;">
                        <svg id="geom-svg" viewBox="0 0 500 300" width="100%" height="300" style="background: #ffffff; border-radius: 8px; border: 1px stroke #e2e8f0; touch-action: none;">
                            <!-- Cuadrícula (Se genera dinámicamente) -->
                            <g id="geom-grid"></g>
                            <!-- Figura geométrica activa -->
                            <polygon id="geom-shape" fill="rgba(66, 153, 225, 0.3)" stroke="#3182ce" stroke-width="3" />
                            <!-- Líneas de cota (Base y altura) -->
                            <g id="geom-dimensions"></g>
                            <!-- Manijas de arrastre -->
                            <g id="geom-handles"></g>
                        </svg>
                    </div>

                    <!-- Panel de Fórmulas y Desafíos -->
                    <div class="geometry-panel">
                        <div class="challenge-box card-inner">
                            <h4>Desafío del Área</h4>
                            <p id="geom-challenge-text">Crea un Rectángulo con un área de <strong>15 unidades²</strong>.</p>
                        </div>
                        
                        <div class="formula-box card-inner">
                            <h4>Cálculo en Tiempo Real</h4>
                            <div class="formula-display" id="geom-formula-text">
                                Base = 6 u, Altura = 5 u<br>
                                Área = Base × Altura = 6 × 5 = 30 u²
                            </div>
                        </div>

                        <div class="flex-center" style="margin-top: 15px; gap: 10px;">
                            <button id="btn-verify-geom" class="btn-primary">Comprobar Figura</button>
                            <button id="btn-new-geom" class="btn-primary" style="display: none;">Siguiente Reto ➔</button>
                        </div>
                        
                        <div class="feedback-message" id="geom-feedback"></div>
                    </div>
                </div>
            </div>
        `;

        this.drawGrid();
        this.registerEvents();
        this.generateNewChallenge();
    }

    drawGrid() {
        const gridG = document.getElementById('geom-grid');
        gridG.innerHTML = '';

        // Ancho 500 = 20 celdas de 25px
        // Alto 300 = 12 celdas de 25px
        const cols = 20;
        const rows = 12;

        // Líneas verticales
        for (let c = 0; c <= cols; c++) {
            const x = c * this.gridSize;
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x);
            line.setAttribute('y1', 0);
            line.setAttribute('x2', x);
            line.setAttribute('y2', 300);
            line.setAttribute('stroke', c % 5 === 0 ? '#cbd5e0' : '#edf2f7');
            line.setAttribute('stroke-width', c % 5 === 0 ? '1.5' : '1');
            gridG.appendChild(line);
        }

        // Líneas horizontales
        for (let r = 0; r <= rows; r++) {
            const y = r * this.gridSize;
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', 0);
            line.setAttribute('y1', y);
            line.setAttribute('x2', 500);
            line.setAttribute('y2', y);
            line.setAttribute('stroke', r % 5 === 0 ? '#cbd5e0' : '#edf2f7');
            line.setAttribute('stroke-width', r % 5 === 0 ? '1.5' : '1');
            gridG.appendChild(line);
        }
    }

    registerEvents() {
        // Selector de figura
        const selectorButtons = document.querySelectorAll('.shape-btn');
        selectorButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                sound.playClick();
                selectorButtons.forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                this.currentShapeType = e.currentTarget.getAttribute('data-shape');
                this.generateNewChallenge();
            });
        });

        // Eventos del ratón/táctiles globales para el SVG
        const svg = document.getElementById('geom-svg');
        
        svg.addEventListener('mousedown', (e) => this.startDrag(e));
        svg.addEventListener('mousemove', (e) => this.drag(e));
        svg.addEventListener('mouseup', () => this.endDrag());
        svg.addEventListener('mouseleave', () => this.endDrag());

        // Soporte táctil
        svg.addEventListener('touchstart', (e) => this.startDrag(e), { passive: false });
        svg.addEventListener('touchmove', (e) => this.drag(e), { passive: false });
        svg.addEventListener('touchend', () => this.endDrag());

        // Botones de control
        document.getElementById('btn-verify-geom').addEventListener('click', () => {
            sound.playClick();
            this.verifyShape();
        });

        document.getElementById('btn-new-geom').addEventListener('click', () => {
            sound.playClick();
            this.generateNewChallenge();
        });
    }

    generateNewChallenge() {
        // Generar un área objetivo según el tipo de figura seleccionado.
        // Las áreas serán números enteros fáciles para que quepan en la rejilla.
        if (this.currentShapeType === 'rectangle') {
            // Áreas posibles: de 4 a 40
            const areas = [6, 8, 10, 12, 15, 16, 18, 20, 24, 30];
            this.targetArea = areas[Math.floor(Math.random() * areas.length)];
            document.getElementById('geom-challenge-text').innerHTML = `Construye un <strong>Rectángulo</strong> que tenga un área de exactamente <strong>${this.targetArea} unidades²</strong>.`;
        } else if (this.currentShapeType === 'triangle') {
            // Áreas posibles: de 4 a 30 (en triángulos, área = (b * h) / 2)
            const areas = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20];
            this.targetArea = areas[Math.floor(Math.random() * areas.length)];
            document.getElementById('geom-challenge-text').innerHTML = `Construye un <strong>Triángulo</strong> que tenga un área de exactamente <strong>${this.targetArea} unidades²</strong>.`;
        } else {
            // Paralelogramo, área = b * h
            const areas = [8, 10, 12, 15, 16, 18, 20, 24, 28, 30];
            this.targetArea = areas[Math.floor(Math.random() * areas.length)];
            document.getElementById('geom-challenge-text').innerHTML = `Construye un <strong>Paralelogramo</strong> que tenga un área de exactamente <strong>${this.targetArea} unidades²</strong>.`;
        }

        // Resetear feedback
        const feedback = document.getElementById('geom-feedback');
        feedback.innerText = "";
        feedback.className = "feedback-message";

        document.getElementById('btn-new-geom').style.display = 'none';
        document.getElementById('btn-verify-geom').style.display = 'inline-block';

        this.updateGeometry();
    }

    // --- Gestión del Arrastre ---

    getMouseGridCoords(e) {
        const svg = document.getElementById('geom-svg');
        const rect = svg.getBoundingClientRect();
        
        let clientX, clientY;
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        const xPx = ((clientX - rect.left) / rect.width) * 500;
        const yPx = ((clientY - rect.top) / rect.height) * 300;

        // Redondear a la celda de la rejilla más cercana
        const xGrid = Math.round(xPx / this.gridSize);
        const yGrid = Math.round(yPx / this.gridSize);

        // Restringir a los límites de la rejilla
        return {
            x: Math.max(0, Math.min(20, xGrid)),
            y: Math.max(0, Math.min(12, yGrid))
        };
    }

    startDrag(e) {
        if (e.target.classList.contains('geom-drag-handle')) {
            if (e.cancelable) e.preventDefault();
            this.draggedHandle = e.target.getAttribute('data-point-id');
        }
    }

    drag(e) {
        if (!this.draggedHandle) return;
        if (e.cancelable) e.preventDefault();

        const gridCoords = this.getMouseGridCoords(e);
        const activeShapePoints = this.points[this.currentShapeType];

        if (this.currentShapeType === 'rectangle') {
            // El vértice fijo está en (3,9)
            // No podemos arrastrar el vértice móvil por debajo/izquierda del fijo
            if (gridCoords.x > activeShapePoints.fixed.x && gridCoords.y < activeShapePoints.fixed.y) {
                activeShapePoints.moving.x = gridCoords.x;
                activeShapePoints.moving.y = gridCoords.y;
            }
        } else if (this.currentShapeType === 'triangle') {
            // fixed está en (3, 9)
            if (this.draggedHandle === 'baseRight') {
                // Debe estar horizontal a la derecha del fijo
                if (gridCoords.x > activeShapePoints.fixed.x) {
                    activeShapePoints.baseRight.x = gridCoords.x;
                }
            } else if (this.draggedHandle === 'apex') {
                // Altura debe ser mayor a 0 (y menor a 9 en valor SVG, es decir, arriba en pantalla)
                if (gridCoords.y < activeShapePoints.fixed.y) {
                    activeShapePoints.apex.x = gridCoords.x;
                    activeShapePoints.apex.y = gridCoords.y;
                }
            }
        } else if (this.currentShapeType === 'parallelogram') {
            if (this.draggedHandle === 'baseRight') {
                if (gridCoords.x > activeShapePoints.fixed.x) {
                    activeShapePoints.baseRight.x = gridCoords.x;
                }
            } else if (this.draggedHandle === 'topLeft') {
                if (gridCoords.y < activeShapePoints.fixed.y) {
                    activeShapePoints.topLeft.x = gridCoords.x;
                    activeShapePoints.topLeft.y = gridCoords.y;
                }
            }
        }

        this.updateGeometry();
    }

    endDrag() {
        if (this.draggedHandle) {
            this.draggedHandle = null;
        }
    }

    // --- Renderizado y Cálculos ---

    updateGeometry() {
        const points = [];
        const activePoints = this.points[this.currentShapeType];

        let base = 0;
        let height = 0;
        let area = 0;
        let formulaHTML = "";

        if (this.currentShapeType === 'rectangle') {
            const pF = activePoints.fixed;
            const pM = activePoints.moving;
            
            // Los 4 puntos: (pF.x, pF.y), (pM.x, pF.y), (pM.x, pM.y), (pF.x, pM.y)
            points.push({x: pF.x, y: pF.y});
            points.push({x: pM.x, y: pF.y});
            points.push({x: pM.x, y: pM.y});
            points.push({x: pF.x, y: pM.y});

            base = pM.x - pF.x;
            height = pF.y - pM.y;
            area = base * height;

            formulaHTML = `
                <strong>Rectángulo:</strong><br>
                Base (<span class="math-blue">b</span>) = ${base} u<br>
                Altura (<span class="math-purple">h</span>) = ${height} u<br>
                Área = <span class="math-blue">b</span> × <span class="math-purple">h</span> = ${base} × ${height} = <strong>${area} u²</strong>
            `;

            this.renderPolygon(points);
            this.renderHandles([
                { id: 'moving', x: pM.x, y: pM.y }
            ]);
            
            // Dibujar cotas
            this.renderDimensions([
                // Línea de base inferior
                { x1: pF.x, y1: pF.y + 0.4, x2: pM.x, y2: pF.y + 0.4, label: `b = ${base}`, color: '#2b6cb0', side: 'bottom' },
                // Línea de altura derecha
                { x1: pM.x + 0.4, y1: pF.y, x2: pM.x + 0.4, y2: pM.y, label: `h = ${height}`, color: '#805ad5', side: 'right' }
            ]);

        } else if (this.currentShapeType === 'triangle') {
            const pF = activePoints.fixed;
            const pB = activePoints.baseRight;
            const pA = activePoints.apex;

            points.push({x: pF.x, y: pF.y});
            points.push({x: pB.x, y: pB.y});
            points.push({x: pA.x, y: pA.y});

            base = pB.x - pF.x;
            height = pF.y - pA.y;
            area = (base * height) / 2;

            formulaHTML = `
                <strong>Triángulo:</strong><br>
                Base (<span class="math-blue">b</span>) = ${base} u<br>
                Altura (<span class="math-purple">h</span>) = ${height} u<br>
                Área = (<span class="math-blue">b</span> × <span class="math-purple">h</span>) ÷ 2 = (${base} × ${height}) ÷ 2 = <strong>${area} u²</strong>
            `;

            this.renderPolygon(points);
            this.renderHandles([
                { id: 'baseRight', x: pB.x, y: pB.y },
                { id: 'apex', x: pA.x, y: pA.y }
            ]);

            // Dibujar cotas y altura interna
            this.renderDimensions([
                // Línea de base inferior
                { x1: pF.x, y1: pF.y + 0.4, x2: pB.x, y2: pB.y + 0.4, label: `b = ${base}`, color: '#2b6cb0', side: 'bottom' },
                // Línea de altura discontinua desde ápice a base (y=9)
                { x1: pA.x, y1: pA.y, x2: pA.x, y2: pF.y, label: `h = ${height}`, color: '#805ad5', side: 'height-line', dashed: true }
            ]);

        } else if (this.currentShapeType === 'parallelogram') {
            const pF = activePoints.fixed;
            const pB = activePoints.baseRight;
            const pTL = activePoints.topLeft;

            // Calcular pTR (superior derecho)
            const width = pB.x - pF.x;
            const pTR = { x: pTL.x + width, y: pTL.y };

            points.push({x: pF.x, y: pF.y});
            points.push({x: pB.x, y: pB.y});
            points.push({x: pTR.x, y: pTR.y});
            points.push({x: pTL.x, y: pTL.y});

            base = width;
            height = pF.y - pTL.y;
            area = base * height;

            formulaHTML = `
                <strong>Paralelogramo:</strong><br>
                Base (<span class="math-blue">b</span>) = ${base} u<br>
                Altura (<span class="math-purple">h</span>) = ${height} u<br>
                Área = <span class="math-blue">b</span> × <span class="math-purple">h</span> = ${base} × ${height} = <strong>${area} u²</strong>
            `;

            this.renderPolygon(points);
            this.renderHandles([
                { id: 'baseRight', x: pB.x, y: pB.y },
                { id: 'topLeft', x: pTL.x, y: pTL.y }
            ]);

            // Dibujar cotas y altura externa/interna
            this.renderDimensions([
                // Línea de base inferior
                { x1: pF.x, y1: pF.y + 0.4, x2: pB.x, y2: pB.y + 0.4, label: `b = ${base}`, color: '#2b6cb0', side: 'bottom' },
                // Línea de altura discontinua
                { x1: pTL.x, y1: pTL.y, x2: pTL.x, y2: pF.y, label: `h = ${height}`, color: '#805ad5', side: 'height-line', dashed: true }
            ]);
        }

        document.getElementById('geom-formula-text').innerHTML = formulaHTML;
    }

    renderPolygon(points) {
        const poly = document.getElementById('geom-shape');
        const pointsStr = points.map(p => `${p.x * this.gridSize},${p.y * this.gridSize}`).join(' ');
        poly.setAttribute('points', pointsStr);
    }

    renderHandles(handles) {
        const handlesG = document.getElementById('geom-handles');
        handlesG.innerHTML = '';

        handles.forEach(h => {
            const xPx = h.x * this.gridSize;
            const yPx = h.y * this.gridSize;

            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', xPx);
            circle.setAttribute('cy', yPx);
            circle.setAttribute('r', '8');
            circle.setAttribute('fill', '#ffffff');
            circle.setAttribute('stroke', '#3182ce');
            circle.setAttribute('stroke-width', '3');
            circle.setAttribute('cursor', 'grab');
            circle.setAttribute('class', 'geom-drag-handle');
            circle.setAttribute('data-point-id', h.id);
            
            handlesG.appendChild(circle);
        });
    }

    renderDimensions(dims) {
        const dimsG = document.getElementById('geom-dimensions');
        dimsG.innerHTML = '';

        dims.forEach(d => {
            const x1 = d.x1 * this.gridSize;
            const y1 = d.y1 * this.gridSize;
            const x2 = d.x2 * this.gridSize;
            const y2 = d.y2 * this.gridSize;

            // Dibujar línea de cota
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1);
            line.setAttribute('y1', y1);
            line.setAttribute('x2', x2);
            line.setAttribute('y2', y2);
            line.setAttribute('stroke', d.color);
            line.setAttribute('stroke-width', '2');
            
            if (d.dashed) {
                line.setAttribute('stroke-dasharray', '4 4');
            }
            dimsG.appendChild(line);

            // Añadir flechas pequeñas a las cotas
            if (!d.dashed) {
                // Para líneas de base/altura normal
                const arrowStart = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                arrowStart.setAttribute('cx', x1);
                arrowStart.setAttribute('cy', y1);
                arrowStart.setAttribute('r', '2.5');
                arrowStart.setAttribute('fill', d.color);
                dimsG.appendChild(arrowStart);

                const arrowEnd = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                arrowEnd.setAttribute('cx', x2);
                arrowEnd.setAttribute('cy', y2);
                arrowEnd.setAttribute('r', '2.5');
                arrowEnd.setAttribute('fill', d.color);
                dimsG.appendChild(arrowEnd);
            }

            // Poner etiqueta de texto
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;

            text.setAttribute('x', midX);
            text.setAttribute('y', d.side === 'bottom' ? midY + 16 : d.side === 'right' ? midY + 4 : midY - 6);
            if (d.side === 'right') {
                text.setAttribute('x', midX + 8);
                text.setAttribute('text-anchor', 'start');
            } else if (d.side === 'height-line') {
                text.setAttribute('x', midX - 8);
                text.setAttribute('text-anchor', 'end');
            } else {
                text.setAttribute('text-anchor', 'middle');
            }
            
            text.setAttribute('fill', d.color);
            text.setAttribute('font-size', '11px');
            text.setAttribute('font-weight', 'bold');
            text.textContent = d.label;

            dimsG.appendChild(text);
        });
    }

    getCurrentArea() {
        const activePoints = this.points[this.currentShapeType];
        let base = 0;
        let height = 0;
        let area = 0;

        if (this.currentShapeType === 'rectangle') {
            base = activePoints.moving.x - activePoints.fixed.x;
            height = activePoints.fixed.y - activePoints.moving.y;
            area = base * height;
        } else if (this.currentShapeType === 'triangle') {
            base = activePoints.baseRight.x - activePoints.fixed.x;
            height = activePoints.fixed.y - activePoints.apex.y;
            area = (base * height) / 2;
        } else if (this.currentShapeType === 'parallelogram') {
            base = activePoints.baseRight.x - activePoints.fixed.x;
            height = activePoints.fixed.y - activePoints.topLeft.y;
            area = base * height;
        }

        return area;
    }

    verifyShape() {
        const currentArea = this.getCurrentArea();
        const feedback = document.getElementById('geom-feedback');
        
        if (currentArea === this.targetArea) {
            sound.playSuccess();
            feedback.innerHTML = `<strong>¡Excelente!</strong> Has construido correctamente la figura con un área de <strong>${currentArea} unidades²</strong>.`;
            feedback.className = "feedback-message success";

            document.getElementById('btn-verify-geom').style.display = 'none';
            document.getElementById('btn-new-geom').style.display = 'inline-block';

            if (this.onWin) {
                this.onWin(20); // Sumar 20 XP
            }
        } else {
            sound.playFailure();
            feedback.innerHTML = `<strong>Incorrecto.</strong> El área actual es de <strong>${currentArea} u²</strong>. Modifica los vértices hasta obtener exactamente <strong>${this.targetArea} u²</strong>.`;
            feedback.className = "feedback-message error";
        }
    }
}
