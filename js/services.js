/**
 * Services Module
 * Quản lý CRUD operations cho Services
 * Hiển thị dạng bảng theo thiết kế dashboard
 */

export class ServicesManager {
    constructor() {
        this.services = [];
        this.editingId = null;
        this.storageKey = 'cms_services';
        this.init();
    }

    /**
     * Khởi tạo module
     */
    async init() {
        await this.loadServices();
        this.setupEventListeners();
        this.renderTable();
        this.renderPreview();
    }

    /**
     * Load services từ localStorage hoặc JSON file
     */
    async loadServices() {
        try {
            // Kiểm tra localStorage trước
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.services = JSON.parse(stored);
                console.log('Loaded services from localStorage');
                return;
            }

            // Nếu không có trong localStorage, load từ JSON
            const response = await fetch('./data/services.json');
            if (!response.ok) {
                throw new Error('Failed to load services');
            }
            this.services = await response.json();
            
            // Lưu vào localStorage
            this.saveToStorage();
            console.log('Loaded services from JSON file');
        } catch (error) {
            console.error('Error loading services:', error);
            this.services = [];
        }
    }

    /**
     * Lưu services vào localStorage
     */
    saveToStorage() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.services));
    }

    /**
     * Setup event listeners cho form
     */
    setupEventListeners() {
        const form = document.getElementById('serviceForm');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
    }

    /**
     * Validate form data
     */
    validateForm(data) {
        const errors = [];

        if (!data.firstName.trim()) {
            errors.push('First Name không được để trống');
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
        const firstName = document.getElementById('serviceFirstName').value;
        const content = document.getElementById('serviceContent').value;

        const formData = { firstName, content };
        
        // Validate
        const errors = this.validateForm(formData);
        if (errors.length > 0) {
            alert('Lỗi:\n' + errors.join('\n'));
            return;
        }

        if (this.editingId) {
            // Update existing service
            this.updateService(this.editingId, formData);
        } else {
            // Create new service
            this.createService(formData);
        }
        
        this.resetForm();
        this.renderTable();
        this.renderPreview();
    }

    /**
     * Tạo service mới
     */
    createService(data) {
        const newId = this.services.length > 0 
            ? Math.max(...this.services.map(s => s.id)) + 1 
            : 1;

        const newService = {
            id: newId,
            services: data.firstName,
            content: data.content
        };

        this.services.push(newService);
        this.saveToStorage();
        
        alert('Đã thêm service thành công!');
    }

    /**
     * Cập nhật service
     */
    updateService(id, data) {
        const index = this.services.findIndex(s => s.id === id);
        if (index !== -1) {
            this.services[index] = {
                ...this.services[index],
                services: data.firstName,
                content: data.content
            };
            this.saveToStorage();
            alert('Đã cập nhật service thành công!');
        }
    }

    /**
     * Xóa service
     */
    deleteService(id) {
        if (confirm('Bạn có chắc chắn muốn xóa service này?')) {
            this.services = this.services.filter(s => s.id !== id);
            this.saveToStorage();
            this.renderTable();
            this.renderPreview();
            alert('Đã xóa service thành công!');
        }
    }

    /**
     * Load service vào form để edit
     */
    editService(id) {
        const service = this.services.find(s => s.id === id);
        if (!service) return;

        document.getElementById('serviceId').value = service.id;
        document.getElementById('serviceFirstName').value = service.services;
        document.getElementById('serviceContent').value = service.content;

        this.editingId = id;

        // Scroll to form
        document.getElementById('serviceForm').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center' 
        });

        // Change button text
        const submitBtn = document.querySelector('#serviceForm button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Service';
    }

    /**
     * Reset form về trạng thái ban đầu
     */
    resetForm() {
        document.getElementById('serviceForm').reset();
        document.getElementById('serviceId').value = '';
        this.editingId = null;
        
        // Reset button text
        const submitBtn = document.querySelector('#serviceForm button[type="submit"]');
        submitBtn.textContent = 'Submit';
    }

    /**
     * Render bảng danh sách services
     */
    renderTable() {
        const tbody = document.getElementById('servicesTableBody');
        
        if (this.services.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">No data available</td></tr>';
            return;
        }

        tbody.innerHTML = this.services.map(service => `
            <tr>
                <td>${service.id}</td>
                <td>${this.escapeHtml(service.services)}</td>
                <td>${this.escapeHtml(service.content)}</td>
                <td>
                    <button class="btn-action btn-edit" onclick="servicesManager.editService(${service.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action btn-delete" onclick="servicesManager.deleteService(${service.id})" title="Delete">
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
            await this.loadServices();
            this.renderTable();
            this.renderPreview();
            alert('Đã reset về dữ liệu mặc định!');
        }
    }

    /**
     * Render Services Preview (Landing Page)
     */
    renderPreview() {
        const container = document.getElementById('servicesPreview');
        if (!container) return;
        
        if (this.services.length === 0) {
            container.innerHTML = '<p style="text-align:center; color:white;">No services available</p>';
            return;
        }

        container.innerHTML = this.services.map(service => `
            <div class="service-card">
                <div class="service-icon">
                    <i class="fas fa-code"></i>
                </div>
                <h3>${this.escapeHtml(service.services)}</h3>
                <p>${this.escapeHtml(service.content)}</p>
            </div>
        `).join('');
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
