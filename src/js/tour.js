// src/js/tour.js
// Tour Interactivo Guiado — Prode Deportivo Showcase 2030

const TOUR_STORAGE_KEY = "prode_tour_completed";

export const TOUR_STEPS = [
    {
        title: "🏆 ¡Bienvenido al Prode Deportivo!",
        badge: "PASO 1 DE 6 — INICIO",
        desc: "Esta plataforma fue creada para vivir la pasión del fútbol pronosticando los resultados del Mundial. Explora cómo competían los fanáticos en cada fase del torneo.",
        navButtonId: "nav-matches",
        highlightId: "logo-cup",
        tip: "Hacé clic en 'Siguiente' para comenzar el recorrido interactivo por cada módulo."
    },
    {
        title: "⚽ Fixture de 104 Partidos y Pronósticos",
        badge: "PASO 2 DE 6 — FIXTURE",
        desc: "Navega por las distintas fases del torneo: Fase de Grupos, 16avos, Octavos, Cuartos, Semifinales y la Gran Final. Los usuarios cargan goles locales y visitantes para sumar puntos.",
        navButtonId: "nav-matches",
        highlightId: "stage-tabs",
        tip: "¡Podés hacer clic en cualquier partido y probar ingresar goles para ver la interactividad!"
    },
    {
        title: "📊 Tablas de Grupos al Instante",
        badge: "PASO 3 DE 6 — POSICIONES",
        desc: "Con cada resultado pronosticado, los 12 grupos del Mundial recalculan automáticamente puntos, diferencia de gol y clasificados en tiempo real, armando los cruces de playoffs.",
        navButtonId: "nav-grupos",
        highlightId: "grupos-view",
        tip: "El algoritmo oficial replica los criterios de desempate de FIFA."
    },
    {
        title: "🛡️ Ligas Legendarias con Amigos",
        badge: "PASO 4 DE 6 — LIGAS PRIVADAS",
        desc: "El corazón social del Prode: los participantes crean sus propias ligas privadas con códigos de invitación ('Amigos del Fútbol', 'Oficina') y definen sus premios personales (asados, trofeos).",
        navButtonId: "nav-legendary",
        highlightId: "legendary-view",
        tip: "Cada liga cuenta con su propio podio interno y tabla de posiciones cerrada."
    },
    {
        title: "💬 Chicanitas, Memes y Folklore",
        badge: "PASO 5 DE 6 — FOLKLORE",
        desc: "Espacio comunitario para compartir chicanas futboleras, stickers, audios y memes cuando un amigo erra un pronóstico clave o sufre un gol de último minuto.",
        navButtonId: "nav-ranking",
        highlightId: "ranking-view",
        tip: "¡Pura picardía y diversión argentina para condimentar cada fecha!"
    },
    {
        title: "🌎 ¡Volveremos en el Mundial 2030!",
        badge: "PASO 6 DE 6 — CIERRE 2030",
        desc: "España, Marruecos, Portugal, Argentina, Uruguay y Paraguay nos esperan en 2030. ¡Gracias por recorrer el Prode! Ahora tienes acceso libre para interactuar y explorar todo el sitio.",
        navButtonId: "nav-matches",
        highlightId: "logo-cup",
        tip: "Podés reiniciar este tour en cualquier momento desde el botón 'Tour 2030' en el encabezado."
    }
];

let currentStepIndex = 0;
let tourOverlay = null;

export function initTour() {
    createTourOverlay();

    // Comprobar si se solicitó disparar el tour automáticamente tras entrar
    if (sessionStorage.getItem("prode_trigger_tour") === "true") {
        sessionStorage.removeItem("prode_trigger_tour");
        setTimeout(() => startTour(0), 400);
    }
}

function createTourOverlay() {
    if (document.getElementById("prode-tour-overlay")) return;

    tourOverlay = document.createElement("div");
    tourOverlay.id = "prode-tour-overlay";
    tourOverlay.className = "fixed inset-0 z-[300] hidden flex-col justify-end sm:justify-center items-center p-4 bg-slate-950/70 backdrop-blur-sm transition-all duration-300 pointer-events-auto";
    
    tourOverlay.innerHTML = `
        <div id="tour-card" class="w-full max-w-lg bg-slate-900 border-2 border-brand-500/50 rounded-3xl p-6 sm:p-7 shadow-[0_0_50px_rgba(34,197,94,0.35)] relative overflow-hidden animate-fadeIn space-y-4 text-white">
            <!-- Decorative Glow -->
            <div class="absolute -top-12 -right-12 w-32 h-32 bg-brand-500/15 rounded-full blur-2xl pointer-events-none"></div>
            <div class="absolute -bottom-12 -left-12 w-32 h-32 bg-cyan-500/15 rounded-full blur-2xl pointer-events-none"></div>

            <!-- Top Header -->
            <div class="flex justify-between items-center relative z-10">
                <span id="tour-step-badge" class="px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-400 text-[10px] sm:text-xs font-black tracking-widest uppercase">
                    PASO 1 DE 6
                </span>
                <button id="btn-tour-close" class="text-slate-400 hover:text-white transition-colors p-1 text-lg rounded-lg hover:bg-slate-800" title="Cerrar Tour">
                    <i class="ph-bold ph-x"></i>
                </button>
            </div>

            <!-- Title & Description -->
            <div class="space-y-2 relative z-10">
                <h3 id="tour-step-title" class="text-xl sm:text-2xl font-black text-white tracking-tight"></h3>
                <p id="tour-step-desc" class="text-sm text-slate-300 leading-relaxed"></p>
                <div id="tour-step-tip" class="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs text-amber-300 flex items-start gap-2">
                    <i class="ph-bold ph-lightbulb text-base shrink-0 mt-0.5 text-amber-400"></i>
                    <span id="tour-step-tip-text"></span>
                </div>
            </div>

            <!-- Navigation Buttons -->
            <div class="pt-2 flex items-center justify-between gap-3 relative z-10 border-t border-slate-800/80">
                <button id="btn-tour-prev" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5">
                    <i class="ph-bold ph-arrow-left"></i> Anterior
                </button>

                <div class="flex items-center gap-1.5" id="tour-dots"></div>

                <button id="btn-tour-next" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-teal-600 hover:from-brand-500 hover:to-teal-500 text-white text-xs font-black transition-all shadow-lg shadow-brand-500/20 flex items-center gap-1.5 cursor-pointer">
                    <span>Siguiente</span> <i class="ph-bold ph-arrow-right"></i>
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(tourOverlay);

    // Event listeners del modal del tour
    document.getElementById("btn-tour-close").addEventListener("click", endTour);
    document.getElementById("btn-tour-prev").addEventListener("click", () => prevStep());
    document.getElementById("btn-tour-next").addEventListener("click", () => nextStep());
}

export function startTour(fromIndex = 0) {
    currentStepIndex = fromIndex;
    if (!tourOverlay) createTourOverlay();
    tourOverlay.classList.remove("hidden");
    tourOverlay.classList.add("flex");
    tourOverlay.style.setProperty("display", "flex", "important");
    renderStep(currentStepIndex);
}

export function endTour() {
    if (tourOverlay) {
        tourOverlay.classList.add("hidden");
        tourOverlay.classList.remove("flex");
        tourOverlay.style.setProperty("display", "none", "important");
    }
    // Remove any highlight classes
    document.querySelectorAll(".tour-highlight").forEach(el => el.classList.remove("tour-highlight"));
    localStorage.setItem(TOUR_STORAGE_KEY, "true");
}

function prevStep() {
    if (currentStepIndex > 0) {
        currentStepIndex--;
        renderStep(currentStepIndex);
    }
}

function nextStep() {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
        currentStepIndex++;
        renderStep(currentStepIndex);
    } else {
        endTour();
    }
}

function renderStep(index) {
    const step = TOUR_STEPS[index];
    if (!step) return;

    // Cambiar a la vista adecuada
    if (step.navButtonId) {
        const btn = document.getElementById(step.navButtonId);
        if (btn) btn.click();
    }

    // Actualizar Textos
    document.getElementById("tour-step-badge").textContent = step.badge;
    document.getElementById("tour-step-title").textContent = step.title;
    document.getElementById("tour-step-desc").textContent = step.desc;
    document.getElementById("tour-step-tip-text").textContent = step.tip;

    // Botón Anterior
    const prevBtn = document.getElementById("btn-tour-prev");
    prevBtn.disabled = index === 0;

    // Botón Siguiente o Finalizar
    const nextBtn = document.getElementById("btn-tour-next");
    if (index === TOUR_STEPS.length - 1) {
        nextBtn.innerHTML = `<span>¡A Explorar! ⚽</span> <i class="ph-bold ph-check-circle"></i>`;
    } else {
        nextBtn.innerHTML = `<span>Siguiente</span> <i class="ph-bold ph-arrow-right"></i>`;
    }

    // Dots indicator
    const dotsContainer = document.getElementById("tour-dots");
    dotsContainer.innerHTML = TOUR_STEPS.map((_, i) => `
        <span class="w-2 h-2 rounded-full transition-all ${i === index ? 'w-5 bg-brand-400' : 'bg-slate-700'}"></span>
    `).join("");

    // Highlight visual en target si existe
    document.querySelectorAll(".tour-highlight").forEach(el => el.classList.remove("tour-highlight"));
    if (step.highlightId) {
        const target = document.getElementById(step.highlightId);
        if (target) {
            target.classList.add("tour-highlight");
            target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
}
