// Script pour enlever les badges de stock ET faire Total = Sous-total + Livraison (sans TVA) + Cacher ligne Total Panier + Cacher unités disponibles
(function () {
    'use strict';

    function removeStockBadges() {
        // Cibler la classe exacte des badges de stock
        const exactBadges = document.querySelectorAll('.absolute.top-4.right-4.z-10');
        exactBadges.forEach(badge => {
            const isInNav = badge.closest('nav') || badge.closest('header') || badge.closest('.navbar');
            if (!isInNav) {
                badge.style.display = 'none';
                badge.style.visibility = 'hidden';
                badge.remove();
            }
        });

        // Variantes possibles
        const variants = document.querySelectorAll('.absolute.top-2.right-2.z-10, .absolute.top-4.right-4');
        variants.forEach(badge => {
            const isInNav = badge.closest('nav') || badge.closest('header');
            if (!isInNav) {
                badge.style.display = 'none';
                badge.remove();
            }
        });

        // Méthode supplémentaire : chercher par texte "En stock"
        const allElements = document.querySelectorAll('.absolute');
        allElements.forEach(element => {
            const text = element.textContent || '';
            if (text.includes('En stock') && text.length < 50) {
                const isInNav = element.closest('nav') || element.closest('header');
                if (!isInNav) {
                    element.style.display = 'none';
                    element.remove();
                }
            }
        });
    }

    function hideUnitsAvailableBadges() {
        // Cacher les badges "X unités disponibles"
        const allDivs = document.querySelectorAll('div.flex.items-center.gap-2');
        
        allDivs.forEach(div => {
            const text = div.textContent || '';
            const cleanText = text.replace(/\s+/g, ' ').trim();
            
            // Chercher "unités disponibles" ou "unité disponible"
            if (cleanText.match(/\d+\s*unité[s]?\s*disponible[s]?/i)) {
                // Vérifier que ce n'est pas dans la navigation
                const isInNav = div.closest('nav') || div.closest('header');
                if (!isInNav) {
                    div.style.display = 'none';
                    div.style.visibility = 'hidden';
                }
            }
        });

        // Méthode alternative : chercher les spans contenant "unités disponibles"
        const allSpans = document.querySelectorAll('span');
        allSpans.forEach(span => {
            const spanText = span.textContent.trim();
            if (spanText.match(/\d+\s*unité[s]?\s*disponible[s]?/i)) {
                // Remonter au div parent qui contient le badge complet
                const parentDiv = span.closest('div.flex.items-center');
                if (parentDiv) {
                    const isInNav = parentDiv.closest('nav') || parentDiv.closest('header');
                    if (!isInNav) {
                        parentDiv.style.display = 'none';
                        parentDiv.style.visibility = 'hidden';
                    }
                }
            }
        });
    }

    function hideTotalPanierLine() {
        // Chercher tous les divs qui contiennent "Total Panier"
        const allDivs = document.querySelectorAll('div.flex.justify-between.items-center');
        
        allDivs.forEach(div => {
            const text = div.textContent || '';
            const cleanText = text.replace(/\s+/g, ' ').trim();
            
            // Chercher spécifiquement "Total Panier" avec montant FCFA
            if (cleanText.match(/Total\s+Panier.*\d+.*FCFA/i)) {
                // Vérifier que ce n'est pas dans la navigation
                const isInNav = div.closest('nav') || div.closest('header');
                if (!isInNav) {
                    div.style.display = 'none';
                    div.style.visibility = 'hidden';
                }
            }
        });

        // Méthode alternative : chercher les spans contenant exactement "Total Panier"
        const allSpans = document.querySelectorAll('span');
        allSpans.forEach(span => {
            if (span.textContent.trim() === 'Total Panier') {
                // Remonter au div parent qui contient la ligne complète
                const parentDiv = span.closest('div.flex.justify-between.items-center');
                if (parentDiv) {
                    const isInNav = parentDiv.closest('nav') || parentDiv.closest('header');
                    if (!isInNav) {
                        parentDiv.style.display = 'none';
                        parentDiv.style.visibility = 'hidden';
                    }
                }
            }
        });
    }

    function fixConfirmationPageTotal() {
        // Corriger le prix total sur la page de confirmation de commande
        
        let sousTotal = 0;
        let livraison = 0;
        
        // 1. Chercher le sous-total dans les détails de la commande
        const allElements = document.querySelectorAll('div, span, p, li, td, dt, dd');
        
        allElements.forEach(element => {
            if (element.offsetParent === null) return;
            
            const text = element.textContent || '';
            const cleanText = text.replace(/\s+/g, ' ').trim();
            
            // Trouver "Sous total"
            if (cleanText.match(/Sous[- ]?total/i) && cleanText.match(/[\d\s]+\s*FCFA/)) {
                const match = cleanText.match(/([\d\s]+)\s*FCFA/);
                if (match) {
                    const valeur = parseInt(match[1].replace(/\s/g, ''));
                    if (valeur > 0) {
                        sousTotal = valeur;
                    }
                }
            }
            
            // Trouver "Livraison" ou "delivery"
            if (!cleanText.match(/gratuite|offerte/i)) {
                if (cleanText.match(/Livraison|Frais de port|Shipping|delivery/i) && cleanText.match(/[\d\s]+\s*FCFA/)) {
                    const match = cleanText.match(/([\d\s]+)\s*FCFA/);
                    if (match) {
                        const valeur = parseInt(match[1].replace(/\s/g, ''));
                        if (valeur > 0 && valeur < 10000) {
                            livraison = valeur;
                        }
                    }
                }
            }
        });
        
        // 2. Si on a trouvé le sous-total, corriger le prix total affiché en haut
        if (sousTotal > 0) {
            const grandTotal = sousTotal + livraison;
            const formattedTotal = grandTotal.toLocaleString('fr-FR').replace(/,/g, ' ') + ' FCFA';
            
            // Chercher le prix total dans le header de la commande
            const priceElements = document.querySelectorAll('p.text-2xl.font-bold');
            
            priceElements.forEach(priceEl => {
                const priceText = priceEl.textContent.trim();
                
                // Si c'est un prix en FCFA
                if (priceText.match(/[\d\s]+\s*FCFA/)) {
                    // Vérifier que c'est bien dans le header de la commande
                    const isInOrderHeader = priceEl.closest('div.text-right') && 
                                          priceEl.parentElement?.querySelector('p.text-gray-600');
                    
                    if (isInOrderHeader && priceEl.textContent !== formattedTotal) {
                        priceEl.textContent = formattedTotal;
                    }
                }
            });
        }
    }

    function makeTotalEqualToSubtotal() {
        // Total = Sous-total + Livraison (la TVA n'est plus prise en compte)

        let sousTotal = 0;
        let livraison = 0;
        let totalElements = [];

        // Chercher tous les éléments textuels
        const allElements = document.querySelectorAll('div, span, p, li, td, dt, dd, strong, h1, h2, h3, h4');

        allElements.forEach(element => {
            // Ignorer les éléments cachés
            if (element.offsetParent === null) return;

            const text = element.textContent || '';
            const cleanText = text.replace(/\s+/g, ' ').trim();

            // 1. Trouver "Sous total" et son montant
            if (cleanText.match(/Sous[- ]?total/i) && cleanText.match(/[\d\s]+\s*FCFA/)) {
                const match = cleanText.match(/([\d\s]+)\s*FCFA/);
                if (match) {
                    const valeur = parseInt(match[1].replace(/\s/g, ''));
                    if (valeur > 0) {
                        sousTotal = valeur;
                    }
                }
            }

            // 2. Trouver "Livraison", "delivery" ou "Frais de port" et son montant
            if (!cleanText.match(/gratuite|offerte/i)) {
                // Cas A: Label et montant dans le même élément
                if (cleanText.match(/Livraison|Frais de port|Shipping|delivery/i) && cleanText.match(/[\d\s]+\s*FCFA/)) {
                    const match = cleanText.match(/([\d\s]+)\s*FCFA/);
                    if (match) {
                        const valeur = parseInt(match[1].replace(/\s/g, ''));
                        if (valeur > 0 && valeur < 10000) {
                            livraison = valeur;
                        }
                    }
                }
                // Cas B: Label dans cet élément, montant dans un élément proche
                else if (cleanText.match(/Livraison|Frais de port|Shipping|delivery/i) && cleanText.length < 50) {
                    let sibling = element.nextElementSibling;
                    while (sibling) {
                        const siblingText = sibling.textContent.replace(/\s+/g, ' ').trim();
                        if (siblingText.match(/[\d\s]+\s*FCFA/)) {
                            const match = siblingText.match(/([\d\s]+)\s*FCFA/);
                            if (match) {
                                const valeur = parseInt(match[1].replace(/\s/g, ''));
                                if (valeur > 0 && valeur < 10000) {
                                    livraison = valeur;
                                }
                            }
                            break;
                        }
                        sibling = sibling.nextElementSibling;
                    }

                    if (livraison === 0 && element.parentElement) {
                        const parentText = element.parentElement.textContent.replace(/\s+/g, ' ').trim();
                        if (parentText.match(/[\d\s]+\s*FCFA/) && !parentText.match(/Total|Sous/i)) {
                            const match = parentText.match(/([\d\s]+)\s*FCFA/);
                            if (match) {
                                const valeur = parseInt(match[1].replace(/\s/g, ''));
                                if (valeur > 0 && valeur < 10000) livraison = valeur;
                            }
                        }
                    }
                }
            }

            // 3. Trouver tous les éléments "Total" (mais PAS "Total Panier" ni "Sous-total")
            if (cleanText.match(/^Total[\d\s]+FCFA$/i) || 
                (cleanText.match(/^Total$/i) && element.nextElementSibling?.textContent.match(/[\d\s]+\s*FCFA/))) {
                
                // Ne pas prendre les "Total Panier"
                if (!cleanText.match(/Panier/i)) {
                    totalElements.push(element);
                }
            }

            // 4. Cacher la ligne TVA
            if (cleanText.match(/TVA/i)) {
                const isMainContainer = element.classList.contains('cart') ||
                    element.classList.contains('sidebar') ||
                    element.classList.contains('panier') ||
                    element.tagName === 'ASIDE' ||
                    element.tagName === 'SECTION' ||
                    element.getAttribute('role') === 'dialog';

                if (!isMainContainer && cleanText.length < 100) {
                    const onlyTVA = cleanText.match(/TVA/i) && !cleanText.match(/Total|Sous|Panier|Cart/i);
                    if (onlyTVA) {
                        element.style.display = 'none';
                        element.style.visibility = 'hidden';
                    }
                }
            }
        });

        // Recherche optimisée de la livraison si non trouvée
        if (livraison === 0 && sousTotal > 0) {
            const allDivs = document.querySelectorAll('div, span, p, tr, li');
            allDivs.forEach(div => {
                const txt = div.innerText || '';
                if (txt.match(/gratuite|offerte/i)) return;

                if ((txt.includes('Livraison') || txt.includes('delivery') || txt.includes('Frais')) && txt.includes('FCFA')) {
                    if (txt.length < 100) {
                        if (txt.match(/Livraison.*[\d\s]+.*FCFA/i) || txt.match(/delivery.*[\d\s]+.*FCFA/i) || txt.match(/Frais.*[\d\s]+.*FCFA/i)) {
                            const match = txt.match(/([\d\s]+)\s*FCFA/);
                            if (match) {
                                const val = parseInt(match[1].replace(/\s/g, ''));
                                if (val > 0 && val < 10000) livraison = val;
                            }
                        }
                    }
                }
            });
        }

        // 5. Appliquer la correction aux totaux
        if (sousTotal > 0) {
            const grandTotal = sousTotal + livraison;
            const formattedTotal = grandTotal.toLocaleString('fr-FR').replace(/,/g, ' ') + ' FCFA';

            // Chercher spécifiquement les lignes "Total" dans les sections de résumé
            const allDivs = document.querySelectorAll('div.flex.justify-between');
            
            allDivs.forEach(div => {
                const text = div.textContent || '';
                const cleanText = text.replace(/\s+/g, ' ').trim();
                
                // Si c'est une ligne "Total XXXX FCFA" (pas "Total Panier" ni "Sous total")
                if (cleanText.match(/^Total[\d\s]+FCFA$/i) && !cleanText.match(/Panier|Sous/i)) {
                    // Trouver le span avec le montant
                    const spans = div.querySelectorAll('span');
                    spans.forEach(span => {
                        if (span.textContent.match(/[\d\s]+\s*FCFA/)) {
                            if (span.textContent.trim() !== formattedTotal) {
                                span.textContent = formattedTotal;
                            }
                        }
                    });
                }
            });

            // Méthode complémentaire : chercher les spans qui ont exactement "Total" comme texte
            const allSpans = document.querySelectorAll('span');
            allSpans.forEach(span => {
                if (span.textContent.trim() === 'Total') {
                    // Le span suivant devrait contenir le montant
                    const parentDiv = span.closest('div.flex.justify-between');
                    if (parentDiv) {
                        const amountSpans = parentDiv.querySelectorAll('span');
                        amountSpans.forEach(amountSpan => {
                            if (amountSpan !== span && amountSpan.textContent.match(/[\d\s]+\s*FCFA/)) {
                                if (amountSpan.textContent.trim() !== formattedTotal) {
                                    amountSpan.textContent = formattedTotal;
                                }
                            }
                        });
                    }
                }
            });
        }
    }

    function runAll() {
        try {
            removeStockBadges();
            hideUnitsAvailableBadges();
            hideTotalPanierLine();
            makeTotalEqualToSubtotal();
            fixConfirmationPageTotal();
        } catch (e) {
            console.error('Erreur script panier:', e);
        }
    }

    // Exécuter immédiatement
    runAll();

    // Exécuter après chargement du DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', runAll);
    }

    // Exécuter après chargement complet
    window.addEventListener('load', runAll);

    // Observer les changements du DOM avec debounce
    let observerTimeout;
    function debouncedRunAll() {
        clearTimeout(observerTimeout);
        observerTimeout = setTimeout(runAll, 300);
    }

    if (document.body) {
        try {
            const observer = new MutationObserver(debouncedRunAll);
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        } catch (e) {
            console.error('Observer error:', e);
        }
    }

    // Exécution périodique
    setInterval(runAll, 1000);
})();