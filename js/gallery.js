/**
 * 2 Dünya Café Bar - Gallery JavaScript
 * Handles gallery modal and image navigation
 */

document.addEventListener('DOMContentLoaded', function() {

    // ========================================
    // Gallery Modal
    // ========================================

    const galleryItems = document.querySelectorAll('.gallery-item');
    const galleryModal = document.getElementById('galleryModal');
    const modalImage = document.getElementById('modalImage');
    const modalClose = document.getElementById('modalClose');
    const modalPrev = document.getElementById('modalPrev');
    const modalNext = document.getElementById('modalNext');

    let currentImageIndex = 0;
    const images = [];

    // Collect all gallery images
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        images.push({
            src: img.src,
            alt: img.alt || `Gallery Image ${index + 1}`
        });

        // Add click event to gallery item
        item.addEventListener('click', function() {
            currentImageIndex = index;
            openModal();
        });

        // Add keyboard support
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `View ${img.alt || 'image'}`);

        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                currentImageIndex = index;
                openModal();
            }
        });
    });

    // Open modal
    function openModal() {
        if (images.length === 0) return;

        galleryModal.classList.add('active');
        updateModalImage();
        document.body.style.overflow = 'hidden'; // Prevent background scrolling

        // Focus on modal for keyboard navigation
        modalClose.focus();
    }

    // Close modal
    function closeModal() {
        galleryModal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // Update modal image
    function updateModalImage() {
        if (images[currentImageIndex]) {
            modalImage.src = images[currentImageIndex].src;
            modalImage.alt = images[currentImageIndex].alt;

            // Add fade-in animation
            modalImage.style.opacity = '0';
            setTimeout(() => {
                modalImage.style.transition = 'opacity 0.3s ease';
                modalImage.style.opacity = '1';
            }, 10);
        }
    }

    // Previous image
    function showPreviousImage() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateModalImage();
    }

    // Next image
    function showNextImage() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateModalImage();
    }

    // Event listeners
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modalPrev) {
        modalPrev.addEventListener('click', function(e) {
            e.stopPropagation();
            showPreviousImage();
        });
    }

    if (modalNext) {
        modalNext.addEventListener('click', function(e) {
            e.stopPropagation();
            showNextImage();
        });
    }

    // Close modal when clicking outside image
    if (galleryModal) {
        galleryModal.addEventListener('click', function(e) {
            if (e.target === galleryModal) {
                closeModal();
            }
        });
    }

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!galleryModal.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeModal();
                break;
            case 'ArrowLeft':
                showPreviousImage();
                break;
            case 'ArrowRight':
                showNextImage();
                break;
        }
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;

    if (modalImage) {
        modalImage.addEventListener('touchstart', function(e) {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        modalImage.addEventListener('touchend', function(e) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
    }

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                showNextImage();
            } else {
                // Swipe right - previous image
                showPreviousImage();
            }
        }
    }

    // ========================================
    // Gallery Hover Effects
    // ========================================

    galleryItems.forEach(item => {
        const overlay = item.querySelector('.gallery-overlay');

        if (overlay) {
            item.addEventListener('mouseenter', function() {
                overlay.style.opacity = '1';
            });

            item.addEventListener('mouseleave', function() {
                overlay.style.opacity = '0';
            });
        }
    });

    // ========================================
    // Lazy Loading for Gallery Images
    // ========================================

    if ('IntersectionObserver' in window) {
        const galleryObserver = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target.querySelector('img');
                    if (img && img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    galleryObserver.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '50px'
        });

        galleryItems.forEach(item => {
            galleryObserver.observe(item);
        });
    }

    // ========================================
    // Preload Adjacent Images
    // ========================================

    function preloadAdjacentImages() {
        if (!galleryModal.classList.contains('active')) return;

        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;
        const nextIndex = (currentImageIndex + 1) % images.length;

        // Preload previous image
        if (images[prevIndex]) {
            const prevImg = new Image();
            prevImg.src = images[prevIndex].src;
        }

        // Preload next image
        if (images[nextIndex]) {
            const nextImg = new Image();
            nextImg.src = images[nextIndex].src;
        }
    }

    // Preload when modal opens or image changes
    galleryModal.addEventListener('transitionend', function() {
        if (galleryModal.classList.contains('active')) {
            preloadAdjacentImages();
        }
    });

    // ========================================
    // Accessibility: Announce Image Changes
    // ========================================

    const announcer = document.createElement('div');
    announcer.setAttribute('role', 'status');
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.style.cssText = `
        position: absolute;
        left: -10000px;
        width: 1px;
        height: 1px;
        overflow: hidden;
    `;
    document.body.appendChild(announcer);

    function announceImageChange() {
        if (images[currentImageIndex]) {
            announcer.textContent = `Viewing ${images[currentImageIndex].alt}, image ${currentImageIndex + 1} of ${images.length}`;
        }
    }

    // Update announcer when image changes
    const originalUpdateModalImage = updateModalImage;
    updateModalImage = function() {
        originalUpdateModalImage();
        announceImageChange();
    };

    // ========================================
    // Console Info
    // ========================================

    console.log(`%cGallery: ${images.length} images loaded`, 'color: #8B4513; font-weight: bold;');

});
