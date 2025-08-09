/**
 * JustInsure Static Site JavaScript
 * Author: Gemini
 * Version: 1.0
 *
 * This script handles:
 * - Accessible modals
 * - Theme (dark/light mode) toggling
 * - Contact form validation and submission
 * - Smooth scrolling for anchor links
 * - Mobile navigation
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Main initialization function
    function init() {
        initTheme();
        initModals();
        initSmoothScroll();
        initContactForm();
        initMobileMenu();
    }

    /**
     * Theme Initializer
     * Handles prefers-color-scheme and localStorage for dark/light mode.
     */
    function initTheme() {
        const themeToggle = document.getElementById('theme-toggle');
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)');
        let currentTheme = localStorage.getItem('theme');

        // Set initial theme based on localStorage or system preference
        if (currentTheme === 'dark' || (!currentTheme && systemPrefersDark.matches)) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
        }

        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            if (theme === 'dark') {
                document.documentElement.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
        });

        // Listen for changes in system preference
        systemPrefersDark.addEventListener('change', e => {
            if (!localStorage.getItem('theme')) {
                if (e.matches) {
                    document.documentElement.setAttribute('data-theme', 'dark');
                } else {
                    document.documentElement.setAttribute('data-theme', 'light');
                }
            }
        });
    }

    /**
     * Modal Initializer
     * Sets up triggers and accessible modal behavior.
     */
    function initModals() {
        const modalTriggers = document.querySelectorAll('.js-modal-trigger');
        let previouslyFocusedElement = null;

        modalTriggers.forEach(trigger => {
            trigger.addEventListener('click', (event) => {
                const modalId = event.currentTarget.dataset.modalId;
                const modal = document.getElementById(modalId);
                if (modal) {
                    openModal(modal);
                }
            });
        });

        function openModal(modal) {
            previouslyFocusedElement = document.activeElement;
            modal.removeAttribute('hidden');
            document.body.classList.add('modal-open');
            setTimeout(() => modal.classList.add('is-open'), 10);
            
            const focusableElements = modal.querySelectorAll(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
            );
            const firstFocusableElement = focusableElements[0];
            const lastFocusableElement = focusableElements[focusableElements.length - 1];

            firstFocusableElement?.focus();

            modal.addEventListener('keydown', (e) => trapFocus(e, firstFocusableElement, lastFocusableElement));
            modal.querySelectorAll('.js-modal-close').forEach(el => 
                el.addEventListener('click', () => closeModal(modal))
            );
            document.addEventListener('keydown', escapeListener);
        }

        function closeModal(modal) {
            modal.classList.remove('is-open');
            document.body.classList.remove('modal-open');
            document.removeEventListener('keydown', escapeListener);

            modal.addEventListener('transitionend', () => {
                modal.setAttribute('hidden', 'true');
            }, { once: true });

            previouslyFocusedElement?.focus();
        }

        function escapeListener(e) {
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal.is-open');
                if (openModal) closeModal(openModal);
            }
        }
        
        function trapFocus(e, firstFocusable, lastFocusable) {
            if (e.key !== 'Tab') return;
            if (e.shiftKey) { // Shift + Tab
                if (document.activeElement === firstFocusable) {
                    lastFocusable.focus();
                    e.preventDefault();
                }
            } else { // Tab
                if (document.activeElement === lastFocusable) {
                    firstFocusable.focus();
                    e.preventDefault();
                }
            }
        }
    }

    /**
     * Smooth Scroll Initializer
     * Respects reduced motion preferences.
     */
    function initSmoothScroll() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#' || !document.querySelector(href)) return;

                e.preventDefault();
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    if (prefersReducedMotion) {
                        targetElement.scrollIntoView();
                    } else {
                        targetElement.scrollIntoView({ behavior: 'smooth' });
                    }
                }
            });
        });
    }

    /**
     * Contact Form Initializer
     * Handles client-side validation and mailto submission.
     */
    function initContactForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;
        
        const submitButton = document.getElementById('submit-button');
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const subjectInput = document.getElementById('subject');
        const messageInput = document.getElementById('message');
        const consentInput = document.getElementById('consent');
        const formStatus = document.getElementById('form-status');
        const honeypot = document.getElementById('fax');
        
        // Spam mitigation state
        let formReady = false;
        let userHasTyped = false;

        // Debounce submit handler
        let isSubmitting = false;
        const debounceSubmit = (callback, wait) => {
            return function(...args) {
                if(isSubmitting) return;
                isSubmitting = true;
                callback(...args);
                setTimeout(() => {
                    isSubmitting = false;
                }, wait);
            }
        }

        // Enable submit button after user interacts
        const enableSubmit = () => {
            if (userHasTyped && formReady) {
                submitButton.disabled = false;
            }
        };

        messageInput.addEventListener('input', () => {
            if(messageInput.value.length > 10) {
                 userHasTyped = true;
                 enableSubmit();
            }
        });
        
        setTimeout(() => {
            formReady = true;
            enableSubmit();
        }, 3000); // 3-second timer

        const validateField = (field) => {
            const group = field.closest('.form-group');
            const errorDiv = group.querySelector('.error-message');
            let isValid = field.checkValidity();
            
            if (field.type === 'checkbox' && !field.checked) {
                isValid = false;
            }

            if (isValid) {
                group.classList.remove('has-error');
                errorDiv.textContent = '';
                errorDiv.style.display = 'none';
            } else {
                group.classList.add('has-error');
                errorDiv.textContent = field.validationMessage;
                errorDiv.style.display = 'block';
            }
            return isValid;
        };
        
        const handleSubmit = debounceSubmit((e) => {
            e.preventDefault();

            // Honeypot check
            if (honeypot.value) {
                console.warn("Honeypot field filled. Submission blocked.");
                return;
            }

            // Validate all fields
            const isNameValid = validateField(nameInput);
            const isEmailValid = validateField(emailInput);
            const isSubjectValid = validateField(subjectInput);
            const isMessageValid = validateField(messageInput);
            const isConsentValid = validateField(consentInput);
            
            const isFormValid = isNameValid && isEmailValid && isSubjectValid && isMessageValid && isConsentValid;

            if (isFormValid) {
                formStatus.textContent = '';
                // If form has an action attribute, let the browser handle it (for Formspree/Netlify)
                if (form.getAttribute('action')) {
                    form.submit();
                } else {
                    // Default mailto: behavior
                    const name = nameInput.value;
                    const email = emailInput.value;
                    const phone = document.getElementById('phone').value;
                    const subject = subjectInput.value;
                    const message = messageInput.value;
                    
                    const body = `Name: ${name}\nEmail: ${email}\nPhone: ${phone || 'N/A'}\n\nMessage:\n${message}`;
                    const mailtoLink = `mailto:hello@justinsure.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                    
                    window.location.href = mailtoLink;
                    
                    formStatus.textContent = 'Your email client has been opened. Please send the message to complete your request.';
                    formStatus.className = 'success';
                    form.reset();
                    submitButton.disabled = true; // Re-disable after submission
                }
            } else {
                formStatus.textContent = 'Please correct the errors above.';
                formStatus.className = 'error';
            }
        }, 1000); // 1-second debounce

        form.addEventListener('submit', handleSubmit);
    }

     /**
     * Mobile Menu Initializer
     * Handles hamburger menu toggle.
     */
    function initMobileMenu() {
        const toggleButton = document.querySelector('.header__mobile-menu-toggle');
        const nav = document.querySelector('.header__nav');

        if (!toggleButton || !nav) return;
        
        // This functionality would be expanded for a real mobile drawer menu
        // For now, it just sets up the listener.
        toggleButton.addEventListener('click', () => {
            const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
            toggleButton.setAttribute('aria-expanded', !isExpanded);
            // In a full implementation, this would toggle a class on the nav/body
            // to show the mobile menu overlay.
            // Example: document.body.classList.toggle('mobile-nav-open');
        });
    }

    // Run the initializer
    init();
});