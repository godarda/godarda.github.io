/**
 * GoDarda - Main JavaScript File (gd.js)
 *
 * Purpose:
 * This file serves as the central hub for client-side interactivity and logic
 * on the GoDarda website. It orchestrates UI behaviors, event handling,
 * security measures, and third-party integrations to ensure a smooth and
 * secure user experience.
 *
 * Key Features and Responsibilities:
 * 1. Security Enhancements:
 *    - Frame Busting: Prevents the site from being loaded inside iframes (clickjacking protection).
 *    - Input Protection: Disables specific keyboard shortcuts (F12, Ctrl+U, etc.) and context menus.
 *
 * 2. User Interface & Interaction:
 *    - Sidebar Management: Handles toggling and collapsing of left/right sidebars.
 *    - Swipe Gestures: Implements touch-based swipe detection for mobile sidebar navigation.
 *    - Scroll Behaviors: Manages "Back to Top" visibility, scroll-triggered modals, and active item highlighting.
 *    - Theme Switcher: Controls Light/Dark mode toggling and persistence via local storage.
 *
 * 3. Utility Functions:
 *    - Clipboard Integration: Provides "Copy to Clipboard" functionality for code blocks.
 *    - User Agent Detection: Identifies Android WebViews or specific app environments.
 *    - Analytics: Configures Google Analytics (GA4) for traffic tracking.
 */

// --------------------------------------------------------------------------
// User Agent Detection
// --------------------------------------------------------------------------
window.userAgent = navigator.userAgent;
const normalizedUserAgent = (window.userAgent || '').toLowerCase();
const isAndroid = /android/.test(normalizedUserAgent);
// Detect if running inside an Android WebView
window.isWebview = (isAndroid && /; wv\)/.test(normalizedUserAgent));
window.isGoDardaApp = window.isWebview || (window.userAgent && window.userAgent.includes("GoDarda"));

if (!window.isGoDardaApp && window.location.pathname.includes("/settings")) {
    window.location.replace("/404");
}

window.addEventListener('DOMContentLoaded', () => {
    if (window.isGoDardaApp) {
        if (typeof setupAppView === 'function') setupAppView();
    } else {
        if (typeof setupWebAppView === 'function') setupWebAppView();
    }
});

// --------------------------------------------------------------------------
// Frame Busting
// --------------------------------------------------------------------------
// Ensures the site is not loaded within an iframe, which can be a security risk (clickjacking).
try {
    if (self !== top) {
        top.location = self.location;
    }
} catch (e) {
    // If the browser's security policy blocks access, hide the page content.
    $(() => { $('html').hide(); });
}

// --------------------------------------------------------------------------
// Swipe Actions
// --------------------------------------------------------------------------
// Global variables to store touch coordinates for swipe detection.
let xDown = null;
let yDown = null;
let xUp = null;
let yUp = null;

const handleTouchStart = (evt) => {
    const firstTouch = (evt.touches || evt.originalEvent.touches)[0];
    xDown = firstTouch.clientX;
    yDown = firstTouch.clientY;
    xUp = null;
    yUp = null;
};

const handleTouchMove = (evt) => {
    if (!xDown || !yDown) return;
    xUp = (evt.originalEvent || evt).touches[0].clientX;
    yUp = (evt.originalEvent || evt).touches[0].clientY;
};

const handleTouchEnd = () => {
    // Prevent swipe actions if a modal is open
    if ($('html').hasClass('dialog-open')) {
        xDown = null;
        yDown = null;
        return;
    }
    if (!xUp || !yUp) return;
    const xDiff = xUp - xDown;
    const yDiff = yUp - yDown;

    // Check if the horizontal movement is significant enough to be considered a swipe
    // Dynamic threshold: Low (50px) if starting from left edge (gutter), High (60%) otherwise to protect code blocks.
    const isEdgeSwipe = xDown < 70;
    const threshold = isEdgeSwipe ? 50 : (0.6 * document.body.clientWidth);

    if ((Math.abs(xDiff) > Math.abs(yDiff)) && (Math.abs(xDiff) > threshold)) {
        if (xDiff > 0) {
            // Swipe right: Open left sidebar
            $('.leftsidebar-collapse').toggleClass('open');
            if (document.activeElement) document.activeElement.blur();
        } else {
            // Swipe left: Close left sidebar
            $('.leftsidebar-collapse').removeClass('open');
        }
    }
    xDown = null;
    yDown = null;
};

// --------------------------------------------------------------------------
// DOM Ready - Main Execution
// --------------------------------------------------------------------------
$(() => {
    // Attach swipe event listeners to the document.
    $(document).on('touchstart', handleTouchStart);
    $(document).on('touchmove', handleTouchMove);
    $(document).on('touchend', handleTouchEnd);

    // --------------------------------------------------------------------------
    // UI Initialization & Event Handlers
    // --------------------------------------------------------------------------
    // Force the default cursor to prevent the I-beam from appearing over text.
    $('body').css('cursor', 'default');
    // Ensure input fields and textareas still show the text cursor for editing.
    $('input, textarea').css('cursor', 'text');

    $(document).on('keydown', '[data-bs-toggle="collapse"][role="button"]', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.currentTarget.click();
    });

    // Remove focus from buttons after click to prevent persistent hover/focus states
    $(document).on('click', '.btn-solid, .btn-outline, .btn-subtle, .btn-text, .btn-styled, .btn-link, a.card, .wvnav-item, #global-action-pill a', (event) => {
        const $btn = $(event.currentTarget);
        setTimeout(() => $btn.blur(), 50);
    });

    // Toggle left sidebar visibility
    $('[data-bs-toggle="leftsidebar"]').on('click', () => {
        $('.leftsidebar-collapse').toggleClass('open');
    });
    $('#rsidebar').on('click', () => {
        $('.leftsidebar-collapse').removeClass('open');
    });
    // Collapse all sidebars
    $('[data-bs-toggle="collapseall"]').on('click', () => {
        $('.leftsidebar-collapse').removeClass('open');
    });
    // Prevent dragging of anchor tags
    $('html').on('dragstart', 'a', () => false);

    // --------------------------------------------------------------------------
    // Security Measures
    // --------------------------------------------------------------------------
    // Disable specific keyboard shortcuts, right-click, and text selection
    $(document).on('keydown', (event) => {
        const { key, ctrlKey, shiftKey } = event;
        // Use event.key instead of deprecated event.keyCode
        if (key === 'F12' || // F12
            (ctrlKey && shiftKey && key.toUpperCase() === 'I') || // Ctrl+Shift+I
            (ctrlKey && key.toUpperCase() === 'U') || // Ctrl+U
            (ctrlKey && key.toUpperCase() === 'S')) { // Ctrl+S
            return false;
        }
    }).on('contextmenu selectstart', () => false);

    // --------------------------------------------------------------------------
    // Scroll-based Behaviors
    // --------------------------------------------------------------------------
    const backToTopDuration = 600;

    // Smooth scroll to top
    $('.back-to-top').on('click', (e) => {
        e.preventDefault();
        $('html, body').animate({ scrollTop: 0 }, backToTopDuration);
    });

    // Scroll active sidebar item into view on page load.
    const $activeItems = $('.sidebar-item-active');
    if ($activeItems.length > 0) {
        const lastActiveItem = $activeItems.last()[0];
        lastActiveItem.scrollIntoView({ block: 'center', behavior: 'auto' });
    }

    const $leftSidebar = $('.leftsidebar-collapse');
    const mobileNavToggle = document.getElementById('rsidebar');
    const mobileNavMenu = document.getElementById('mobile-rightsidebar');
    if (mobileNavMenu && window.MutationObserver) {
        const addMobileBackIcons = () => {
            mobileNavMenu.querySelectorAll('.menu-back .menu-item:not([data-back-icon])').forEach((button) => {
                const icon = document.createElement('i');
                icon.className = 'menu-item-icon bi bi-arrow-left';
                icon.setAttribute('aria-hidden', 'true');
                button.setAttribute('data-back-icon', '');
                button.prepend(icon);
            });
        };
        const backButtonIconObserver = new MutationObserver(addMobileBackIcons);
        backButtonIconObserver.observe(mobileNavMenu, { childList: true, subtree: true });
    }

    const staticBackdrop = document.getElementById('staticBackdrop');
    const $globalPill = $("#global-action-pill");
    const $pillShare = $("#pill-share-button");
    const $pillTop = $("#pill-back-to-top");

    // Share Button Logic
    $pillShare.on('click', async (e) => {
        if (window.isGoDardaApp) return; // App handles "share:" protocol natively
        e.preventDefault();
        const url = window.location.href;
        const title = document.title;
        if (navigator.share) {
            try { await navigator.share({ title, url }); } catch (err) { console.error('Share failed:', err); }
        } else {
            navigator.clipboard.writeText(url);
            alert("Link copied to clipboard!");
        }
    });

    let isScrollingToTop = false;
    // Back to Top Logic
    $pillTop.on('click', (e) => {
        e.preventDefault();
        isScrollingToTop = true;
        $('html, body').animate({ scrollTop: 0 }, backToTopDuration).promise().then(() => { isScrollingToTop = false; });
    });

    let ticking = false;
    let isPillVisible = false;

    const checkScrollDependentUI = () => {
        const scrollTop = $(window).scrollTop();
        const scrollableHeight = $(document).height() - $(window).height();
        const scrollPercent = scrollableHeight > 4 ? (scrollTop / scrollableHeight) * 100 : 0;

        // Show modal once per day when user scrolls past 50% of the page
        if (scrollPercent >= 50 && !isScrollingToTop) {
            const currentDate = new Date().toLocaleDateString();
            const lastShownDate = localStorage.getItem('status');
            if (lastShownDate !== currentDate && staticBackdrop) {
                window.bootstrap.Dialog.getOrCreateInstance(staticBackdrop).show();
                localStorage.setItem('status', currentDate);
            }
        }

        // Toggle Global Pill visibility at 50% scroll
        if (scrollPercent >= 50) {
            if (!isPillVisible) {
                $globalPill.stop(true).fadeIn(250).css('display', 'flex');
                isPillVisible = true;
            }
        } else {
            if (isPillVisible) {
                $globalPill.stop(true).fadeOut(500);
                isPillVisible = false;
            }
        }
    };

    $(window).on('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                checkScrollDependentUI();

                // Auto-close sidebars on scroll
                if ($leftSidebar.hasClass('open')) $leftSidebar.removeClass('open');
                if (mobileNavToggle && window.bootstrap && window.bootstrap.Menu) {
                    const mobileNavMenu = window.bootstrap.Menu.getInstance(mobileNavToggle);
                    if (mobileNavMenu) mobileNavMenu.hide();
                }

                ticking = false;
            });
            ticking = true;
        }
    });

    // Check scroll state on load to handle pages that load at the bottom (e.g., from bfcache)
    checkScrollDependentUI();

    // --------------------------------------------------------------------------
    // Theme Management (Dark/Light Mode)
    // --------------------------------------------------------------------------
    // Updates the theme switcher UI to reflect the active theme.
    const showActiveTheme = (theme, focus = false) => {
        const $appThemeRadios = $('#app [name="theme-radio"]');
        if ($appThemeRadios.length) {
            $appThemeRadios.filter(`[data-bs-theme-value="${theme}"]`).prop('checked', true);
        }

        const $themeSwitchers = $('[data-theme-switcher]');
        if (!$themeSwitchers.length) {
            return;
        }

        const $btnToActive = $(`[data-bs-theme-value="${theme}"]`);
        const iconClass = $btnToActive.first().find('i').attr('class');
        const themeIconClass = iconClass.replace(/(^|\s)menu-item-icon(?=\s|$)/, '').trim();
        $('[data-bs-theme-value]').removeClass('active').attr('aria-pressed', 'false');
        $btnToActive.addClass('active').attr('aria-pressed', 'true');
        $themeSwitchers.each(function () {
            const $themeSwitcher = $(this);
            const $icon = $themeSwitcher.find('.theme-switcher-icon');
            const menuItemIcon = $icon.hasClass('menu-item-icon') ? 'menu-item-icon ' : '';
            const themeName = $themeSwitcher.find('.theme-switcher-text').text().trim();
            $icon.attr('class', `${menuItemIcon}${themeIconClass}`);
            $themeSwitcher.attr('aria-label', `${themeName} (${theme})`);
        });

        if (focus) {
            $themeSwitchers.filter(':visible').first().trigger('focus');
        }
    };

    const syncStoredTheme = () => {
        const theme = getStoredTheme() || 'light';
        const resolvedTheme = theme === 'auto'
            ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
            : theme;

        if (document.documentElement.getAttribute('data-bs-theme') !== resolvedTheme) {
            setTheme(theme);
        }
        showActiveTheme(theme);
    };

    // Reapply saved preferences when a page is restored from the back/forward cache.
    $(window).on('pageshow', (event) => {
        syncStoredTheme();
        if (event.originalEvent && event.originalEvent.persisted) {
            checkScrollDependentUI();
        }
    });

    // Initialize theme on DOM load.
    syncStoredTheme();

    // Keep an open tab in sync when the preference changes in another tab.
    $(window).on('storage', (event) => {
        const storageEvent = event.originalEvent;
        if (!storageEvent || storageEvent.key !== 'theme') return;
        syncStoredTheme();
    });

    // Handle theme switching from the Bootstrap menu.
    $('.theme-menu [data-bs-theme-value]').on('click', (event) => {
        event.preventDefault();
        const theme = $(event.currentTarget).data('bs-theme-value');
        setStoredTheme(theme);
        setTheme(theme);
        showActiveTheme(theme, true);

        const mobileNavToggle = document.getElementById('rsidebar');
        if ($(event.currentTarget).closest('#mobile-rightsidebar').length && mobileNavToggle && window.bootstrap && window.bootstrap.Menu) {
            const mobileNavMenu = window.bootstrap.Menu.getInstance(mobileNavToggle);
            if (mobileNavMenu) mobileNavMenu.hide();
        }
    });

    // Handle theme switching from the radio buttons in the app footer
    $('#app input[name="theme-radio"]').on('change', (event) => {
        const theme = $(event.currentTarget).data('bs-theme-value');
        setStoredTheme(theme);
        setTheme(theme);
        showActiveTheme(theme, true);
    });

    // --------------------------------------------------------------------------
    // Clipboard Functionality
    // --------------------------------------------------------------------------
    // Initialize tooltips for copy buttons
    $('.copy-btn').each(function () {
        // Set attributes via JS to avoid repetition in HTML config
        $(this).attr('data-bs-toggle', 'tooltip');
        $(this).css('cursor', 'pointer');
        if (!this.getAttribute('title') && !this.getAttribute('data-bs-original-title')) {
            this.setAttribute('title', 'Copy');
        }
        if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
            new bootstrap.Tooltip(this);
        }
    });

    // Lazy-initialize tooltip on hover to handle cases where Bootstrap loads late.
    $('.copy-btn').on('mouseenter', function () {
        // Ensure attributes exist
        $(this).attr('data-bs-toggle', 'tooltip');
        $(this).css('cursor', 'pointer');
        if (!this.getAttribute('title') && !this.getAttribute('data-bs-original-title')) {
            this.setAttribute('title', 'Copy');
        }
        if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip && !bootstrap.Tooltip.getInstance(this)) {
            new bootstrap.Tooltip(this).show();
        }
    });

    // Handles the "copy" button on code blocks.
    $('.copy-btn').on('click', (event) => {
        const $button = $(event.currentTarget);
        const $card = $button.closest('.card');
        if ($card.length) {
            const $pre = $card.next('pre');
            if ($pre.length) {
                const pageUrl = window.location.href;
                const codeToCopy = `${pageUrl}\n\n${$pre.text()}`;
                navigator.clipboard.writeText(codeToCopy).then(() => {
                    const $icon = $button.find('i');
                    const originalIconClass = $icon.attr('class');
                    $icon.attr('class', 'bi bi-clipboard-check');

                    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
                        const btnElement = $button[0];
                        let tooltip = bootstrap.Tooltip.getInstance(btnElement);
                        if (!tooltip) {
                            tooltip = new bootstrap.Tooltip(btnElement);
                        }
                        $button.attr('data-bs-original-title', 'Copied!');
                        tooltip.show();
                        setTimeout(() => {
                            tooltip.hide();
                            $button.attr('data-bs-original-title', 'Copy');
                            $icon.attr('class', originalIconClass);
                        }, 2000);
                    }
                }).catch(err => {
                    console.error('Failed to copy text: ', err);
                });
            }
        }
    });

    // --------------------------------------------------------------------------
    // Modal Back Button Support
    // --------------------------------------------------------------------------
    $(document).on('shown.bs.dialog', '.dialog', () => {
        history.pushState({ dialogOpen: true }, '', window.location.href);
    });

    $(document).on('hidden.bs.dialog', '.dialog', function() {
        if ($(this).data('is-popstate')) {
            $(this).removeData('is-popstate');
        } else if (history.state && history.state.dialogOpen) {
            history.back();
        }
    });

    $(window).on('popstate', () => {
        const $openDialog = $('.dialog[open]');
        if ($openDialog.length) {
            $openDialog.data('is-popstate', true);
            window.bootstrap.Dialog.getOrCreateInstance($openDialog[0]).hide();
        }
    });
});

// --------------------------------------------------------------------------
// Google Analytics Configuration
// --------------------------------------------------------------------------
window.dataLayer = window.dataLayer || [];
function gtag(){ window.dataLayer.push(arguments); }
gtag('js', new Date());

if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" && window.location.protocol !== "file:") {
    gtag('config', 'G-8ZJLP1KH1R', {
        ignore_referrer: 'true'
    });
}

// --------------------------------------------------------------------------
// Set the current year for use in the footer or other parts of the site.
const year = new Date().getFullYear();
