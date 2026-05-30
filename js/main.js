// Módulo principal (Orquestador de la aplicación GeoIntelecto)
import { sound } from './sound.js';
import { ConfettiEffect } from './confetti.js';
import { BalanceSimulator } from './balance.js';
import { IntegerNumberLine } from './integers.js';
import { FractionExplorer } from './fractions.js';
import { GeometryArea } from './geometry.js';

class App {
    constructor() {
        this.xp = 0;
        this.level = 1;
        this.levelName = "Novato Matemático";
        this.muted = false;
        
        // Registro de logros conseguidos
        this.achievements = {
            balance: false,
            integers: false,
            fractions: false,
            geometry: false
        };

        // Instancias de módulos
        this.modules = {};
        this.confetti = null;
        
        // Mapeo de niveles
        this.levelThresholds = [
            { level: 1, xp: 0, name: "Novato Matemático" },
            { level: 2, xp: 50, name: "Aprendiz de Números" },
            { level: 3, xp: 120, name: "Geómetra de Hierro" },
            { level: 4, xp: 220, name: "Mago del Álgebra" },
            { level: 5, xp: 350, name: "Genio Intelecto" }
        ];

        this.init();
    }

    init() {
        // Cargar datos de localStorage
        this.loadProgress();

        // Inicializar confeti global
        const confettiCanvas = document.getElementById('confetti-canvas');
        if (confettiCanvas) {
            this.confetti = new ConfettiEffect(confettiCanvas);
        }

        // Registrar navegación por pestañas
        this.registerNavigation();
        
        // Registrar botones globales (Sonido, Reiniciar Progreso)
        this.registerGlobalEvents();

        // Actualizar HUD de gamificación
        this.updateHUD();

        // Cargar por defecto la primera pestaña
        this.switchTab('balance');
    }

    registerNavigation() {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                sound.playClick();
                const tabId = e.currentTarget.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });
    }

    registerGlobalEvents() {
        // Botón de silencio
        const muteBtn = document.getElementById('btn-mute');
        if (muteBtn) {
            muteBtn.addEventListener('click', () => {
                this.muted = sound.toggleMute();
                muteBtn.innerHTML = this.muted ? '🔇' : '🔊';
                muteBtn.classList.toggle('muted', this.muted);
            });
        }

        // Botón reiniciar
        const resetBtn = document.getElementById('btn-reset-all');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm('¿Seguro que quieres reiniciar todo tu progreso (puntos y medallas)?')) {
                    sound.playClick();
                    localStorage.removeItem('geointelecto_xp');
                    localStorage.removeItem('geointelecto_achievements');
                    this.xp = 0;
                    this.level = 1;
                    this.levelName = "Novato Matemático";
                    this.achievements = {
                        balance: false,
                        integers: false,
                        fractions: false,
                        geometry: false
                    };
                    this.updateHUD();
                    this.switchTab('balance');
                    
                    // Recargar módulo activo
                    this.loadModule('balance');
                }
            });
        }

        // Responder al redimensionamiento para el confeti
        window.addEventListener('resize', () => {
            if (this.confetti && this.confetti.active) {
                this.confetti.resize();
            }
        });
    }

    switchTab(tabId) {
        // Ocultar todas las vistas
        const views = document.querySelectorAll('.tab-view');
        views.forEach(v => v.classList.remove('active'));

        // Desactivar botones de navegación
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(b => b.classList.remove('active'));

        // Activar vista y botón seleccionado
        const activeView = document.getElementById(`view-${tabId}`);
        if (activeView) {
            activeView.classList.add('active');
        }
        
        const activeBtn = document.querySelector(`.nav-btn[data-tab="${tabId}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // Cargar/inicializar la lógica del módulo respectivo
        this.loadModule(tabId);
    }

    loadModule(tabId) {
        // Destruir o reinicializar para evitar duplicación de eventos
        const containerId = `${tabId}-module-container`;
        
        // Crear instancia del módulo
        if (tabId === 'balance') {
            this.modules.balance = new BalanceSimulator(containerId, (earnedXP) => this.addXP('balance', earnedXP));
        } else if (tabId === 'integers') {
            this.modules.integers = new IntegerNumberLine(containerId, (earnedXP) => this.addXP('integers', earnedXP));
        } else if (tabId === 'fractions') {
            this.modules.fractions = new FractionExplorer(containerId, (earnedXP) => this.addXP('fractions', earnedXP));
        } else if (tabId === 'geometry') {
            this.modules.geometry = new GeometryArea(containerId, (earnedXP) => this.addXP('geometry', earnedXP));
        }
    }

    addXP(moduleName, amount) {
        this.xp += amount;
        
        // Disparar confeti
        if (this.confetti) {
            this.confetti.start();
        }

        // Verificar si desbloquea logro por primera vez en este módulo
        let newBadgeUnlocked = false;
        if (!this.achievements[moduleName]) {
            this.achievements[moduleName] = true;
            newBadgeUnlocked = true;
            this.triggerBadgePopup(moduleName);
        }

        // Guardar progreso
        this.saveProgress();

        // Verificar subida de nivel
        const previousLevel = this.level;
        this.checkLevelUp();

        if (this.level > previousLevel && !newBadgeUnlocked) {
            // Sonido de level up
            sound.playLevelUp();
        }

        this.updateHUD();
    }

    checkLevelUp() {
        let currentLevelObj = this.levelThresholds[0];
        
        for (let i = 0; i < this.levelThresholds.length; i++) {
            if (this.xp >= this.levelThresholds[i].xp) {
                currentLevelObj = this.levelThresholds[i];
            } else {
                break;
            }
        }

        this.level = currentLevelObj.level;
        this.levelName = currentLevelObj.name;
    }

    triggerBadgePopup(moduleName) {
        const badgeNames = {
            balance: { title: "Maestro del Equilibrio", desc: "Despejaste tu primera ecuación con éxito.", icon: "⚖️" },
            integers: { title: "Salto Perfecto", desc: "Dominaste los saltos en la recta numérica.", icon: "↔️" },
            fractions: { title: "Cazador de Pizzas", desc: "Comprendiste las equivalencias de fracciones.", icon: "🍕" },
            geometry: { title: "Arquitecto de Áreas", desc: "Construiste figuras espaciales exactas.", icon: "📐" }
        };

        const info = badgeNames[moduleName];
        
        // Crear elemento flotante
        const popup = document.createElement('div');
        popup.className = 'achievement-toast glass-panel';
        popup.innerHTML = `
            <div class="toast-icon">${info.icon}</div>
            <div class="toast-body">
                <h5>🏆 ¡LOGRO DESBLOQUEADO!</h5>
                <h4>${info.title}</h4>
                <p>${info.desc}</p>
            </div>
        `;
        document.body.appendChild(popup);

        // Sonido triunfal especial
        sound.playLevelUp();

        // Eliminar después de 4 segundos
        setTimeout(() => {
            popup.classList.add('fade-out');
            setTimeout(() => popup.remove(), 500);
        }, 3500);
    }

    updateHUD() {
        // Actualizar XP y Nivel
        document.getElementById('hud-xp-val').innerText = this.xp;
        document.getElementById('hud-level-val').innerText = this.level;
        document.getElementById('hud-levelname-val').innerText = this.levelName;

        // Calcular barra de progreso al siguiente nivel
        let currentThreshold = 0;
        let nextThreshold = 100;
        
        const currentLevelIndex = this.levelThresholds.findIndex(t => t.level === this.level);
        if (currentLevelIndex !== -1) {
            currentThreshold = this.levelThresholds[currentLevelIndex].xp;
            if (currentLevelIndex + 1 < this.levelThresholds.length) {
                nextThreshold = this.levelThresholds[currentLevelIndex + 1].xp;
            } else {
                nextThreshold = currentThreshold; // Máximo nivel alcanzado
            }
        }

        const bar = document.getElementById('hud-xp-progress');
        if (nextThreshold === currentThreshold) {
            bar.style.width = '100%';
        } else {
            const progressPct = ((this.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
            bar.style.width = `${Math.min(100, Math.max(0, progressPct))}%`;
        }

        // Iluminar medallas en el panel
        for (const [key, value] of Object.entries(this.achievements)) {
            const badgeEl = document.getElementById(`badge-${key}`);
            if (badgeEl) {
                if (value) {
                    badgeEl.classList.remove('locked');
                    badgeEl.classList.add('unlocked');
                } else {
                    badgeEl.classList.add('locked');
                    badgeEl.classList.remove('unlocked');
                }
            }
        }
    }

    saveProgress() {
        localStorage.setItem('geointelecto_xp', this.xp.toString());
        localStorage.setItem('geointelecto_achievements', JSON.stringify(this.achievements));
    }

    loadProgress() {
        const savedXP = localStorage.getItem('geointelecto_xp');
        if (savedXP !== null) {
            this.xp = parseInt(savedXP);
            this.checkLevelUp();
        }

        const savedBadges = localStorage.getItem('geointelecto_achievements');
        if (savedBadges !== null) {
            try {
                this.achievements = JSON.parse(savedBadges);
            } catch (e) {
                console.error("Error al leer logros guardados", e);
            }
        }
    }
}

// Inicializar la app al cargar el DOM
window.addEventListener('DOMContentLoaded', () => {
    window.appInstance = new App();
});
export {};
