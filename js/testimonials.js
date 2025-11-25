/**
 * Testimonials Module
 * Quản lý CRUD operations cho Testimonials
 * Hiển thị dạng bảng theo thiết kế dashboard và carousel preview
 */

export class TestimonialsManager {
    constructor() {
        this.testimonials = [];
        this.editingId = null;
        this.storageKey = 'cms_testimonials';
        this.currentSlide = 0;
        this.autoSlideInterval = null;
        this.autoSlideDelay = 5000; // 5 seconds
        this.init();
    }

    /**
     * Khởi tạo module
     */
    async init() {
        await this.loadTestimonials();
        this.setupEventListeners();
        this.setupCarouselControls();
        this.renderTable();
        this.renderCarousel();
        this.startAutoSlide();
    }

    /**
     * Load testimonials từ localStorage hoặc JSON file
     */
    async loadTestimonials() {
        try {
            // Kiểm tra localStorage trước
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.testimonials = JSON.parse(stored);
                console.log('Loaded testimonials from localStorage');
                return;
            }

            // Nếu không có trong localStorage, load từ JSON
            const response = await fetch('./data/testimonials.json');
            if (!response.ok) {
                throw new Error('Failed to load testimonials');
            }
            this.testimonials = await response.json();
            
            // Lưu vào localStorage
            this.saveToStorage();
            console.log('Loaded testimonials from JSON file');
        } catch (error) {
            console.error('Error loading testimonials:', error);
            this.testimonials = [];
        }
    }

    /**
     * Lưu testimonials vào localStorage
     */
    saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.testimonials));
    }

    /**
     * Setup event listeners cho form
     */
    setupEventListeners() {
        const form = document.getElementById('testimonialForm');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }

    /**
     * Setup carousel controls
     */
    setupCarouselControls() {
        const prevBtn = document.getElementById('carouselPrev');
        const nextBtn = document.getElementById('carouselNext');
        const carousel = document.getElementById('testimonialsCarousel');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.prevSlide());
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextSlide());
        }

        // Pause on hover
        if (carousel) {
            carousel.addEventListener('mouseenter', () => this.stopAutoSlide());
            carousel.addEventListener('mouseleave', () => this.startAutoSlide());
        }
    }

    /**
     * Validate form data
     */
    validateForm(data) {
        const errors = [];

        if (!data.username.trim()) {
            errors.push('Username không được để trống');
        }

        if (!data.job.trim()) {
            errors.push('Job description không được để trống');
        }

        if (!data.content.trim()) {
            errors.push('Content không được để trống');
        } else if (data.content.length < 10) {
            errors.push('Content phải có ít nhất 10 ký tự');
        }

        return errors;
    }

    /**
     * Xử lý submit form (thêm mới hoặc cập nhật)
     */
    handleSubmit() {
        const username = document.getElementById('testimonialUsername').value;
        const job = document.getElementById('testimonialJob').value;
        const content = document.getElementById('testimonialContent').value;

        const formData = { username, job, content };
        
        // Validate
        const errors = this.validateForm(formData);
        if (errors.length > 0) {
            alert('Lỗi:\n' + errors.join('\n'));
            return;
        }

        if (this.editingId) {
            // Update existing testimonial
            this.updateTestimonial(this.editingId, formData);
        } else {
            // Create new testimonial
            this.createTestimonial(formData);
        }
        
        this.resetForm();
        this.renderTable();
        this.renderCarousel();
    }

    /**
     * Tạo testimonial mới
     */
    createTestimonial(data) {
        const newId = this.testimonials.length > 0 
            ? Math.max(...this.testimonials.map(t => t.id)) + 1 
            : 1;

        const newTestimonial = {
            id: newId,
            username: data.username,
            job: data.job,
            content: data.content
        };

        this.testimonials.push(newTestimonial);
        this.saveToStorage();
        
        alert('Đã thêm testimonial thành công!');
    }

    /**
     * Cập nhật testimonial
     */
    updateTestimonial(id, data) {
        const index = this.testimonials.findIndex(t => t.id === id);
        if (index !== -1) {
            this.testimonials[index] = {
                ...this.testimonials[index],
                username: data.username,
                job: data.job,
                content: data.content
            };
            this.saveToStorage();
            alert('Đã cập nhật testimonial thành công!');
        }
    }

    /**
     * Xóa testimonial
     */
    deleteTestimonial(id) {
        if (confirm('Bạn có chắc chắn muốn xóa testimonial này?')) {
            this.testimonials = this.testimonials.filter(t => t.id !== id);
            this.saveToStorage();
            
            // Reset slide index if needed
            if (this.currentSlide >= this.testimonials.length) {
                this.currentSlide = Math.max(0, this.testimonials.length - 1);
            }
            
            this.renderTable();
            this.renderCarousel();
            alert('Đã xóa testimonial thành công!');
        }
    }

    /**
     * Load testimonial vào form để edit
     */
    editTestimonial(id) {
        const testimonial = this.testimonials.find(t => t.id === id);
        if (!testimonial) return;

        document.getElementById('testimonialId').value = testimonial.id;
        document.getElementById('testimonialUsername').value = testimonial.username;
        document.getElementById('testimonialJob').value = testimonial.job;
        document.getElementById('testimonialContent').value = testimonial.content;

        this.editingId = id;

        // Scroll to form
        document.getElementById('testimonialForm').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });

        // Change button text
        const submitBtn = document.querySelector('#testimonialForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Testimonial';
    }

    /**
     * Reset form về trạng thái ban đầu
     */
    resetForm() {
        document.getElementById('testimonialForm').reset();
        document.getElementById('testimonialId').value = '';
        this.editingId = null;
        
        // Reset button text
        const submitBtn = document.querySelector('#testimonialForm button[type="submit"]');
        submitBtn.textContent = 'Submit';
    }

    /**
     * Render bảng danh sách testimonials
     */
    renderTable() {
        const tbody = document.getElementById('testimonialsTableBody');
        
        if (this.testimonials.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No data available</td></tr>';
            return;
        }

        tbody.innerHTML = this.testimonials.map(testimonial => `
            <tr>
                <td>${testimonial.id}</td>
                <td>${this.escapeHtml(testimonial.username)}</td>
                <td>${this.escapeHtml(testimonial.job)}</td>
                <td>${this.escapeHtml(testimonial.content)}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="testimonialsManager.editTestimonial(${testimonial.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="testimonialsManager.deleteTestimonial(${testimonial.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Reset về dữ liệu mặc định từ JSON
     */
    async resetToDefault() {
        if (confirm('Bạn có chắc chắn muốn reset về dữ liệu mặc định? Tất cả thay đổi sẽ bị mất!')) {
            localStorage.removeItem(this.storageKey);
            this.currentSlide = 0;
            await this.loadTestimonials();
            this.renderTable();
            this.renderCarousel();
            this.startAutoSlide();
            alert('Đã reset về dữ liệu mặc định!');
        }
    }

    /**
     * Render Carousel Preview
     */
    renderCarousel() {
        const container = document.getElementById('testimonialsCarousel');
        const indicators = document.getElementById('carouselIndicators');
        
        if (!container) return;
        
        if (this.testimonials.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:white;">No testimonials available</p>';
            if (indicators) indicators.innerHTML = '';
            return;
        }

        container.innerHTML = this.testimonials.map((testimonial, index) => `
            <div class="testimonial-slide ${index === this.currentSlide ? 'active' : ''}">
                <div class="testimonial-avatar">
                    ${this.getInitials(testimonial.username)}
                </div>
                <div class="testimonial-content">
                    "${this.escapeHtml(testimonial.content)}"
                </div>
                <div class="testimonial-author">${this.escapeHtml(testimonial.username)}</div>
                <div class="testimonial-job">${this.escapeHtml(testimonial.job)}</div>
            </div>
        `).join('');

        // Render indicators
        if (indicators) {
            indicators.innerHTML = this.testimonials.map((_, index) => `
                <span class="indicator ${index === this.currentSlide ? 'active' : ''}" 
                      onclick="testimonialsManager.goToSlide(${index})"></span>
            `).join('');
        }
    }

    /**
     * Get initials from name
     */
    getInitials(name) {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }

    /**
     * Next slide
     */
    nextSlide() {
        this.currentSlide = (this.currentSlide + 1) % this.testimonials.length;
        this.updateCarousel();
    }

    /**
     * Previous slide
     */
    prevSlide() {
        this.currentSlide = (this.currentSlide - 1 + this.testimonials.length) % this.testimonials.length;
        this.updateCarousel();
    }

    /**
     * Go to specific slide
     */
    goToSlide(index) {
        this.currentSlide = index;
        this.updateCarousel();
        this.stopAutoSlide();
        this.startAutoSlide();
    }

    /**
     * Update carousel display
     */
    updateCarousel() {
        const slides = document.querySelectorAll('.testimonial-slide');
        const indicators = document.querySelectorAll('.indicator');

        slides.forEach((slide, index) => {
            if (index === this.currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        indicators.forEach((indicator, index) => {
            if (index === this.currentSlide) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });
    }

    /**
     * Start auto slide
     */
    startAutoSlide() {
        this.stopAutoSlide();
        if (this.testimonials.length > 1) {
            this.autoSlideInterval = setInterval(() => {
                this.nextSlide();
            }, this.autoSlideDelay);
        }
    }

    /**
     * Stop auto slide
     */
    stopAutoSlide() {
        if (this.autoSlideInterval) {
            clearInterval(this.autoSlideInterval);
            this.autoSlideInterval = null;
        }
    }

    /**
     * Escape HTML để tránh XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
