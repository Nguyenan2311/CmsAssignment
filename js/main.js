/**
 * Main Dashboard Controller
 * Điều phối toàn bộ hệ thống CMS Dashboard
 * Quản lý khởi tạo các modules
 */

import { ServicesManager } from './services.js';
import { TestimonialsManager } from './testimonials.js';

class DashboardController {
    constructor() {
        this.init();
    }

    /**
     * Khởi tạo Dashboard
     */
    async init() {
        // Khởi tạo các managers
        window.servicesManager = new ServicesManager();
        window.testimonialsManager = new TestimonialsManager();

        // Setup preview toggle
        this.setupPreviewToggle();
        
        // Setup clear data button
        this.setupClearData();

        // Log thông tin
        console.log('✅ Dashboard System Initialized');
        console.log('📊 Features:');
        console.log('  - Services Management (CRUD)');
        console.log('  - Testimonials Management (CRUD)');
        console.log('  - Landing Page Preview');
        console.log('  - Auto-sliding Carousel');
        console.log('  - LocalStorage Persistence');
        console.log('  - Form Validation');
        console.log('  - Responsive Design');
        console.log('  - Performance Optimized');
    }

    /**
     * Setup clear data button
     */
    setupClearData() {
        const clearBtn = document.getElementById('clearDataBtn');
        
        if (clearBtn) {
            clearBtn.addEventListener('click', async () => {
                if (confirm('Bạn có chắc chắn muốn reset tất cả dữ liệu về mặc định?')) {
                    await window.servicesManager.resetToDefault();
                    await window.testimonialsManager.resetToDefault();
                }
            });
        }
    }

    /**
     * Setup preview toggle
     */
    setupPreviewToggle() {
        const toggleBtn = document.getElementById('previewToggle');
        const previewContent = document.getElementById('previewContent');

        if (toggleBtn && previewContent) {
            toggleBtn.addEventListener('click', () => {
                previewContent.classList.toggle('active');
                
                // Save state to localStorage
                const isActive = previewContent.classList.contains('active');
                localStorage.setItem('previewVisible', isActive);
            });

            // Restore state from localStorage
            const savedState = localStorage.getItem('previewVisible');
            if (savedState === 'true') {
                previewContent.classList.add('active');
            }
        }
    }
}

/**
 * Initialize Dashboard when DOM is ready
 */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new DashboardController();
    });
} else {
    new DashboardController();
}

/**
 * Performance monitoring
 */
window.addEventListener('load', () => {
    if (window.performance) {
        const perfData = window.performance.timing;
        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
        console.log(`⏱️ Page Load Time: ${pageLoadTime}ms`);
    }
});

/**
 * Export for external use
 */
export { DashboardController };
