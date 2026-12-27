const DX_WA_BASE = "https://wa.me/+918262878500";

async function loadComponents() {
    try {
        const basePath = '/';

        // --- Load Header ---
        const headerPlaceholder = document.getElementById('header-placeholder');
        if (headerPlaceholder) {
            const headerRes = await fetch(`${basePath}components/header.html`);
            if (headerRes.ok) {
                headerPlaceholder.innerHTML = await headerRes.text();
                setTimeout(() => {
                    initMobileMenu();
                    setActiveLink();
                }, 50);
            }
        }

        // --- Load Footer ---
        const footerPlaceholder = document.getElementById('footer-placeholder');
        if (footerPlaceholder) {
            const footerRes = await fetch(`${basePath}components/footer.html`);
            if (footerRes.ok) {
                footerPlaceholder.innerHTML = await footerRes.text();
                setActiveLink();
            }
        }

        // --- Load Global Alert Popup Component (auto-mounts on ALL pages) ---
        let alertPlaceholder = document.getElementById('alert-placeholder');
        if (!alertPlaceholder && !document.getElementById('dxGlobalAlert')) {
            alertPlaceholder = document.createElement('div');
            alertPlaceholder.id = 'alert-placeholder';
            document.body.appendChild(alertPlaceholder);
        }
        if (alertPlaceholder && !document.getElementById('dxGlobalAlert')) {
            const alertRes = await fetch(`${basePath}components/Alert.html`);
            if (alertRes.ok) {
                alertPlaceholder.innerHTML = await alertRes.text();
                bindAlertEvents();
            }
        } else {
            ensureAlertMarkup();
        }

    } catch (error) {
        console.error("Error loading components:", error);
        ensureAlertMarkup();
    }
}

// Inline fallback so popup still works even if fetch fails (e.g., local file preview)
function ensureAlertMarkup() {
    if (document.getElementById('dxGlobalAlert')) {
        bindAlertEvents();
        return;
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
<div id="dxGlobalAlert" class="dx-alert-modal" role="dialog" aria-modal="true" aria-labelledby="dxAlertTitle" aria-hidden="true">
    <div class="dx-alert-card" onclick="event.stopPropagation()">
        <div class="dx-alert-glow"></div>
        <button type="button" class="dx-alert-close" aria-label="Close popup" onclick="closeAlert()">&times;</button>
        <div class="dx-alert-badge" id="dxAlertBadge">
            <span class="dx-badge-dot"></span>
            <span id="dxAlertBadgeText">REQUEST RECEIVED</span>
        </div>
        <div class="dx-alert-icon-wrap" id="dxAlertIconWrap">
            <i id="dxAlertIcon" class="fa-solid fa-circle-check"></i>
        </div>
        <div class="dx-alert-body">
            <h3 id="dxAlertTitle">Thank You!</h3>
            <p id="dxAlertMessage">Your request has been submitted successfully. Our team will reach out shortly.</p>
            <div class="dx-alert-meta" id="dxAlertMeta" style="display: none;"></div>
        </div>
        <div class="dx-alert-actions">
            <a id="dxAlertWhatsappBtn" class="dx-alert-wa-btn" href="${DX_WA_BASE}" target="_blank" rel="noopener">
                <i class="fa-brands fa-whatsapp"></i>
                <span id="dxAlertWhatsappLabel">Chat on WhatsApp</span>
            </a>
            <button type="button" class="dx-alert-btn" id="dxAlertDoneBtn" onclick="closeAlert()">Done</button>
        </div>
        <p class="dx-alert-trust" id="dxAlertTrust">
            <i class="fa-solid fa-bolt"></i> Fastest response on WhatsApp • Typically under 2 hours
        </p>
    </div>
</div>`;
    document.body.appendChild(wrapper.firstElementChild);
    bindAlertEvents();
}

function bindAlertEvents() {
    const modal = document.getElementById('dxGlobalAlert');
    if (!modal || modal.dataset.bound === 'true') return;
    modal.dataset.bound = 'true';
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAlert();
    });
}

// Mobile Menu Toggle & Work Dropdown
function initMobileMenu() {
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const workDropdown = document.getElementById('work-dropdown');
    const workToggle = workDropdown ? workDropdown.querySelector('.nav-drop-toggle') : null;

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.add('show-menu');
            navToggle.style.display = 'none';
        });
    }

    if (navClose && navMenu) {
        navClose.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
            if (navToggle) navToggle.style.display = 'block';
        });
    }

    if (workDropdown && workToggle) {
        workToggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = workDropdown.classList.toggle('is-open');
            workToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        document.addEventListener('click', (e) => {
            if (!workDropdown.contains(e.target)) {
                workDropdown.classList.remove('is-open');
                workToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    const navLinks = document.querySelectorAll('a.menu, .nav-drop-item');
    navLinks.forEach(n => n.addEventListener('click', () => {
        if (navMenu) navMenu.classList.remove('show-menu');
        if (navToggle) navToggle.style.display = 'block';
        if (workDropdown && workToggle) {
            workDropdown.classList.remove('is-open');
            workToggle.setAttribute('aria-expanded', 'false');
        }
    }));
}

// Active Nav Link Highlighter
function setActiveLink() {
    const path = window.location.pathname;
    let currentPage = path.split("/").pop();
    if (currentPage === "") currentPage = "index.html";

    const navLinks = document.querySelectorAll('a.menu');
    navLinks.forEach(link => {
        link.classList.remove('menu-active');
        const linkHref = link.getAttribute('href');

        if (linkHref && linkHref !== "/" && path.includes(linkHref.replace('.html', ''))) {
            link.classList.add('menu-active');
        } else if ((path === "/" || path.endsWith("/index.html")) && !path.includes('/case-studies') && linkHref === "/") {
            link.classList.add('menu-active');
        }
    });

    const workToggle = document.querySelector('.nav-drop-toggle');
    if (workToggle) {
        if (path.includes('/case-studies')) {
            workToggle.classList.add('menu-active');
        } else {
            workToggle.classList.remove('menu-active');
        }
    }
}

// Main Portfolio Tab Switcher
function switchWorkTab(tabId, btnElement) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    btnElement.classList.add('active');
}

// Meta Ads: Reports vs Videos Switcher (Responsive Class-Based)
function filterMetaMediaType(selectedType, element) {
    document.querySelectorAll('.client-filter .client-pill').forEach(pill => {
        pill.classList.remove('active');
    });
    element.classList.add('active');

    const gridContainer = document.querySelector('#meta-ads .showcase-grid');
    if (gridContainer) {
        if (selectedType === 'video') {
            gridContainer.classList.add('is-video-view');
        } else {
            gridContainer.classList.remove('is-video-view');
        }
    }

    const cards = document.querySelectorAll('#meta-ads .showcase-card');
    cards.forEach(card => {
        if (card.getAttribute('data-type') === selectedType) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Video Editing Tab Sub-Category Switcher
function filterReelTab(category, btnElement) {
    document.querySelectorAll('.reel-filter .client-pill').forEach(pill => {
        pill.classList.remove('active');
    });
    btnElement.classList.add('active');

    const allReels = document.querySelectorAll('.reels-pure-grid .reel-item');
    allReels.forEach(reel => {
        if (reel.getAttribute('data-category') === category) {
            reel.style.display = 'block';
        } else {
            reel.style.display = 'none';
        }
    });
}

// Lazy Video Player (YouTube & Generic)
function playVideoFacade(container, embedUrl) {
    const separator = embedUrl.includes('?') ? '&' : '?';
    container.innerHTML = `
        <iframe 
            src="${embedUrl}${separator}autoplay=1" 
            title="Video Player" 
            style="width:100%;height:100%;border:none;border-radius:18px;" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen>
        </iframe>
    `;
    container.style.cursor = 'default';
    container.onclick = null;
}

// Instagram Reel Iframe Injector
function playInstagramFacade(container, rawUrl) {
    let cleanUrl = rawUrl.split('?')[0];
    if (!cleanUrl.endsWith('/')) cleanUrl += '/';
    const embedUrl = cleanUrl.includes('/embed/') ? cleanUrl : `${cleanUrl}embed/`;

    container.innerHTML = `
        <iframe 
            src="${embedUrl}" 
            title="Instagram Reel Player" 
            allowtransparency="true" 
            allowfullscreen="true" 
            frameborder="0" 
            scrolling="no" 
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture">
        </iframe>
    `;
    container.style.cursor = 'default';
    container.onclick = null;
}

// Google Drive Centered Player
function playDriveFacade(container, rawDriveUrl) {
    let fileId = '';

    const matchD = rawDriveUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (matchD && matchD[1]) {
        fileId = matchD[1];
    } else if (rawDriveUrl.includes('id=')) {
        fileId = rawDriveUrl.split('id=')[1].split('&')[0];
    }

    if (!fileId) {
        console.error("Invalid Drive link:", rawDriveUrl);
        return;
    }

    const previewUrl = `https://drive.google.com/file/d/${fileId}/preview`;

    container.innerHTML = `
        <div class="drive-player-wrapper">
            <iframe 
                src="${previewUrl}" 
                title="Drive Reel" 
                allow="autoplay; fullscreen" 
                allowfullscreen>
            </iframe>
        </div>
    `;
    container.style.cursor = 'default';
    container.onclick = null;
}

// Lightbox Handlers
function openReportLightbox(imageSrc) {
    const modal = document.getElementById('reportLightbox');
    const modalImg = document.getElementById('lightboxImg');
    if (modal && modalImg) {
        modalImg.src = imageSrc;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeReportLightbox() {
    const modal = document.getElementById('reportLightbox');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

/* POP up JS */

// First-time visit detection & popup display
function initFirstVisitPopup() {
    const hasVisited = localStorage.getItem('digixcale_visited');

    if (!hasVisited) {
        setTimeout(() => {
            const popup = document.getElementById('welcomePopup');
            if (popup) {
                popup.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }, 2000);
    }
}

function closePopup() {
    const popup = document.getElementById('welcomePopup');
    if (popup) {
        popup.classList.remove('active');
        document.body.style.overflow = 'auto';
        localStorage.setItem('digixcale_visited', 'true');
    }
}

// --- Lead Generation Modal Logic ---
function initLeadModal() {
    const seenModal = sessionStorage.getItem('digixcale_lead_seen');

    if (!seenModal) {
        setTimeout(() => {
            const modal = document.getElementById('leadModal');
            if (modal) {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }, 2500);
    }
}

function closeLeadModal() {
    const modal = document.getElementById('leadModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
        sessionStorage.setItem('digixcale_lead_seen', 'true');
    }
}

// Helper to build safe WhatsApp URL with pre-filled text
function buildWhatsAppUrl(text) {
    if (!text) return DX_WA_BASE;
    return `${DX_WA_BASE}?text=${encodeURIComponent(text)}`;
}

// Helper to safely escape HTML inside meta chips
function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Form Submit -> WhatsApp Direct Message + Branded Confirmation Popup
function handleLeadSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const name = document.getElementById('leadName').value.trim();
    const phone = document.getElementById('leadPhone').value.trim();
    const business = document.getElementById('leadBusiness').value.trim() || 'Not specified';
    const service = document.getElementById('leadService').value;
    const firstName = name.split(' ')[0] || 'there';

    const message = `*New Audit Request - DigiXcale*\n\n` +
                    `*Name:* ${name}\n` +
                    `*Phone:* ${phone}\n` +
                    `*Business/Website:* ${business}\n` +
                    `*Service Needed:* ${service}`;

    const waUrl = buildWhatsAppUrl(message);

    // Track Audit Popup Lead in GA4
    if (typeof gtag === 'function' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
        gtag('event', 'generate_lead', {
            lead_source: 'audit_popup',
            service_selected: service,
            page_path: location.pathname
        });
    }

    // Open WhatsApp in new tab
    window.open(waUrl, '_blank', 'noopener');

    // Reset form & close modal
    form.reset();
    closeLeadModal();

    // Show branded confirmation popup (in case browser blocks the new tab too)
    showAlert(
        `Thanks ${firstName}! Your free growth audit details are ready on WhatsApp. If WhatsApp didn't open automatically, tap the button below.`,
        'success',
        'Audit Request Ready!',
        {
            badge: 'AUDIT LAUNCHED',
            meta: [
                { icon: 'fa-solid fa-layer-group', text: service },
                { icon: 'fa-solid fa-phone', text: phone }
            ],
            whatsappUrl: waUrl,
            whatsappLabel: 'Open WhatsApp Chat',
            doneLabel: 'Back to Website',
            trustText: '100% Free Audit • Direct reply from Team DigiXcale'
        }
    );
}

// --- Home Page FAQ Accordion Engine ---
function toggleHomeFaq(button) {
    const currentItem = button.closest('.faq-accordion-item');
    const isAlreadyOpen = currentItem.classList.contains('open');

    document.querySelectorAll('.faq-accordion-item').forEach(item => {
        item.classList.remove('open');
    });

    if (!isAlreadyOpen) {
        currentItem.classList.add('open');
    }
}

// Global Alert / Form Confirmation Popup Trigger
let alertTimer = null;

function showAlert(message, type = 'success', title = '', options = {}) {
    ensureAlertMarkup();
    const modal = document.getElementById('dxGlobalAlert');
    if (!modal) {
        window.alert(message);
        return;
    }

    const titleElem = document.getElementById('dxAlertTitle');
    const msgElem = document.getElementById('dxAlertMessage');
    const iconElem = document.getElementById('dxAlertIcon');
    const badgeText = document.getElementById('dxAlertBadgeText');
    const metaElem = document.getElementById('dxAlertMeta');
    const waBtn = document.getElementById('dxAlertWhatsappBtn');
    const waLabel = document.getElementById('dxAlertWhatsappLabel');
    const doneBtn = document.getElementById('dxAlertDoneBtn');
    const trustElem = document.getElementById('dxAlertTrust');

    modal.classList.remove('type-success', 'type-error', 'type-info');

    if (type === 'success') {
        modal.classList.add('type-success');
        titleElem.textContent = title || "Thank You!";
        iconElem.className = "fa-solid fa-circle-check";
        if (badgeText) badgeText.textContent = options.badge || "REQUEST RECEIVED";
    } else if (type === 'error') {
        modal.classList.add('type-error');
        titleElem.textContent = title || "Something Went Wrong";
        iconElem.className = "fa-solid fa-triangle-exclamation";
        if (badgeText) badgeText.textContent = options.badge || "SUBMISSION FAILED";
    } else {
        modal.classList.add('type-info');
        titleElem.textContent = title || "Notice";
        iconElem.className = "fa-solid fa-circle-info";
        if (badgeText) badgeText.textContent = options.badge || "NOTICE";
    }

    msgElem.textContent = message;

    // Optional submitted details summary chips
    if (metaElem) {
        const metaItems = Array.isArray(options.meta) ? options.meta.filter(m => m && m.text) : [];
        if (metaItems.length > 0) {
            metaElem.innerHTML = metaItems
                .map(item => `<span><i class="${escapeHtml(item.icon || 'fa-solid fa-check')}"></i> ${escapeHtml(item.text)}</span>`)
                .join('');
            metaElem.style.display = 'flex';
        } else {
            metaElem.innerHTML = '';
            metaElem.style.display = 'none';
        }
    }

    // WhatsApp CTA button
    if (waBtn) {
        const showWa = options.showWhatsapp !== false && type !== 'info';
        waBtn.style.display = showWa ? 'inline-flex' : 'none';
        waBtn.href = options.whatsappUrl || DX_WA_BASE;
        if (waLabel) waLabel.textContent = options.whatsappLabel || "Chat on WhatsApp Now";
    }

    if (doneBtn) {
        doneBtn.textContent = options.doneLabel || "Done";
    }

    if (trustElem) {
        const trustMsg = options.trustText || (type === 'error'
            ? "Reach us directly on WhatsApp so we don't miss your inquiry"
            : "Fastest response on WhatsApp • Typically under 2 hours");
        trustElem.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-shield-halved' : 'fa-bolt'}"></i> ${escapeHtml(trustMsg)}`;
        trustElem.style.display = type === 'info' ? 'none' : 'flex';
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (alertTimer) clearTimeout(alertTimer);
    const autoCloseMs = typeof options.autoCloseMs === 'number'
        ? options.autoCloseMs
        : (type === 'info' ? 5000 : 0);

    if (autoCloseMs > 0) {
        alertTimer = setTimeout(() => closeAlert(), autoCloseMs);
    }
}

function closeAlert() {
    const modal = document.getElementById('dxGlobalAlert');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto';
    }
    if (alertTimer) {
        clearTimeout(alertTimer);
        alertTimer = null;
    }
}

// Unified AJAX Handler for ALL .glass-form Web3Forms across every page
function initGlassForms() {
    document.querySelectorAll('form.glass-form').forEach(form => {
        if (form.dataset.dxBound === 'true') return;
        form.dataset.dxBound = 'true';

        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"], .submit-btn');
            const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

            const formData = new FormData(form);
            const fullName = (formData.get('Full_Name') || '').toString().trim();
            const phone = (formData.get('Phone_Number') || '').toString().trim();
            const service = (formData.get('Service_Interested') || '').toString().trim() || 'Growth Marketing';
            const userMessage = (formData.get('Message') || '').toString().trim();
            const firstName = fullName.split(' ')[0] || 'there';

            const waText = `Hi DigiXcale! I just submitted the contact form on your website.\n\n` +
                           `Name: ${fullName || 'N/A'}\n` +
                           `Phone: ${phone || 'N/A'}\n` +
                           `Service: ${service}` +
                           (userMessage ? `\nMessage: ${userMessage}` : '');
            const waUrl = buildWhatsAppUrl(waText);

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.classList.add('is-loading');
                submitBtn.innerHTML = `<span class="dx-btn-spinner"></span> Sending...`;
            }

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                const result = await response.json().catch(() => ({}));

                if (response.ok && result.success !== false) {
                    // Track lead ONLY on verified submission success
                    if (typeof gtag === 'function' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
                        gtag('event', 'generate_lead', {
                            lead_source: 'contact_form',
                            service_selected: service,
                            page_path: location.pathname
                        });
                    }

                    form.reset();

                    const metaItems = [{ icon: 'fa-solid fa-layer-group', text: service }];
                    if (phone) metaItems.push({ icon: 'fa-solid fa-phone', text: phone });

                    showAlert(
                        `Thanks ${firstName}! We've received your inquiry. Our team will connect with you within 2 hours — or ping us directly on WhatsApp for an instant reply.`,
                        'success',
                        'Inquiry Received!',
                        {
                            badge: 'REQUEST RECEIVED',
                            meta: metaItems,
                            whatsappUrl: waUrl,
                            whatsappLabel: 'Chat on WhatsApp Now',
                            doneLabel: 'Done',
                            trustText: 'Fastest response on WhatsApp • Typically under 2 hours'
                        }
                    );
                } else {
                    throw new Error(result.message || 'Submission failed');
                }
            } catch (error) {
                console.error('Form submission error:', error);
                showAlert(
                    `Sorry ${firstName}, we couldn't submit your form right now. Please tap below to send your inquiry straight to us on WhatsApp — zero details lost.`,
                    'error',
                    'Could Not Send Form',
                    {
                        badge: 'SUBMISSION FAILED',
                        whatsappUrl: waUrl,
                        whatsappLabel: 'Send via WhatsApp Instead',
                        doneLabel: 'Try Again'
                    }
                );
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('is-loading');
                    submitBtn.innerHTML = originalBtnHtml;
                }
            }
        });
    });
}

// Global Escape Key Handler (Lightbox + Lead Modal + Global Alert)
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeReportLightbox();
        closeAlert();
        closeLeadModal();
    }
});

// Run Initialization on Load
document.addEventListener("DOMContentLoaded", () => {
    loadComponents();
    initGlassForms();
    initLeadModal();
    initFirstVisitPopup();

    if (typeof Swiper === 'function' && document.querySelector('.testi-swiper')) {
        new Swiper('.testi-swiper', {
            loop: true,
            spaceBetween: 30,
            grabCursor: true,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                0: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 }
            }
        });
    }
});

// ================= GA4 PHONE & WHATSAPP CLICK TRACKING =================
document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link || typeof gtag !== 'function') return;
    if (['localhost', '127.0.0.1'].includes(location.hostname)) return;

    if ((link.protocol || '').toLowerCase() === 'tel:') {
        gtag('event', 'phone_click', { link_url: link.href, page_path: location.pathname });
    } else if ((link.hostname || '').toLowerCase().includes('wa.me')) {
        gtag('event', 'whatsapp_click', { link_url: link.href, page_path: location.pathname });
    }
});
