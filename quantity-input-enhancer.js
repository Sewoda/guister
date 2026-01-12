// Script pour remplacer les boutons +/- par un champ de saisie directe
(function () {
    'use strict';

    function replaceQuantityButtons() {
        // Chercher tous les boutons qui contiennent - ou +
        const allButtons = document.querySelectorAll('button');

        allButtons.forEach(btn => {
            const text = btn.textContent.trim();

            // Si c'est un bouton + ou -
            if (text === '+' || text === '-' || text === '−') {
                // Trouver le conteneur parent
                const container = btn.parentElement;

                if (!container) return;

                // Vérifier si on a déjà traité ce conteneur
                if (container.dataset.quantityEnhanced === 'true') return;

                // Chercher tous les boutons +/- dans ce conteneur
                const buttons = container.querySelectorAll('button');
                let minusBtn = null;
                let plusBtn = null;

                buttons.forEach(b => {
                    const t = b.textContent.trim();
                    if (t === '-' || t === '−') minusBtn = b;
                    if (t === '+') plusBtn = b;
                });

                // Si on a les deux boutons
                if (minusBtn && plusBtn) {
                    // Chercher l'élément qui affiche la quantité (entre les boutons)
                    let quantityElement = null;
                    const children = Array.from(container.children);

                    for (let child of children) {
                        if (child !== minusBtn && child !== plusBtn) {
                            const childText = child.textContent.trim();
                            if (/^\d+$/.test(childText)) {
                                quantityElement = child;
                                break;
                            }
                        }
                    }

                    if (quantityElement) {
                        const currentQty = parseInt(quantityElement.textContent) || 1;

                        // Marquer comme traité
                        container.dataset.quantityEnhanced = 'true';

                        // Créer l'input
                        const input = document.createElement('input');
                        input.type = 'number';
                        input.min = '1';
                        input.max = '999';
                        input.value = currentQty;
                        input.className = 'quantity-direct-input';
                        input.style.cssText = `
                            width: 80px;
                            padding: 8px 12px;
                            text-align: center;
                            border: 2px solid #e5e7eb;
                            border-radius: 6px;
                            font-size: 16px;
                            font-weight: 600;
                            background: white;
                            color: #1f2937;
                            outline: none;
                            transition: border-color 0.2s;
                        `;

                        // Style au focus
                        input.addEventListener('focus', function () {
                            this.style.borderColor = '#3b82f6';
                        });

                        input.addEventListener('blur', function () {
                            this.style.borderColor = '#e5e7eb';
                        });

                        // Empêcher les valeurs invalides
                        input.addEventListener('input', function () {
                            let val = parseInt(this.value);
                            if (isNaN(val) || val < 1) {
                                this.value = 1;
                            } else if (val > 999) {
                                this.value = 999;
                            }
                        });

                        // Quand la valeur change, simuler des clics
                        input.addEventListener('change', function () {
                            const newQty = parseInt(this.value) || 1;
                            const oldQty = parseInt(quantityElement.textContent) || 1;
                            const diff = newQty - oldQty;

                            if (diff > 0) {
                                // Cliquer sur + plusieurs fois
                                for (let i = 0; i < diff; i++) {
                                    setTimeout(() => plusBtn.click(), i * 50);
                                }
                            } else if (diff < 0) {
                                // Cliquer sur - plusieurs fois
                                for (let i = 0; i < Math.abs(diff); i++) {
                                    setTimeout(() => minusBtn.click(), i * 50);
                                }
                            }
                        });

                        // CACHER les boutons +/-
                        minusBtn.style.display = 'none';
                        plusBtn.style.display = 'none';

                        // Remplacer l'affichage de quantité par l'input
                        quantityElement.innerHTML = '';
                        quantityElement.appendChild(input);

                        console.log('Boutons +/- remplacés par input');
                    }
                }
            }
        });
    }

    // Ajouter le style pour masquer les flèches du input number
    function addStyles() {
        if (!document.getElementById('quantity-input-styles')) {
            const style = document.createElement('style');
            style.id = 'quantity-input-styles';
            style.textContent = `
                .quantity-direct-input::-webkit-inner-spin-button,
                .quantity-direct-input::-webkit-outer-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
                .quantity-direct-input {
                    -moz-appearance: textfield;
                }
            `;
            document.head.appendChild(style);
        }
    }

    function run() {
        try {
            addStyles();
            replaceQuantityButtons();
        } catch (e) {
            console.error('Erreur quantity enhancer:', e);
        }
    }

    // Exécuter au chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
    } else {
        run();
    }

    window.addEventListener('load', run);

    // Observer pour les modals qui s'ouvrent
    if (document.body) {
        const observer = new MutationObserver(() => {
            setTimeout(run, 200);
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // Exécution périodique
    setInterval(run, 1500);
})();
