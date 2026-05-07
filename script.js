const API_BASE_URL = 'http://localhost:8000';

// Global State
let cart = JSON.parse(localStorage.getItem('aurelia_cart')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initIntersectionObserver();
    initCart();
    initChat();
    
    // Page specific initializations
    if (document.getElementById('product-grid')) fetchProducts();
    if (document.getElementById('contact-form')) initContactForm();
    if (document.getElementById('checkout-form')) initCheckout();
});

// Header Scroll Effect
function initHeaderScroll() {
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// Fade-in Animations
function initIntersectionObserver() {
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// Product Fetching
async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        const products = await response.json();
        renderProducts(products);
    } catch (error) {
        console.error('Error fetching products:', error);
    }
}

function renderProducts(products) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = products.map(product => `
        <div class="product-card fade-in">
            <div class="product-image">
                <img src="${product.imageUrl}" alt="${product.name}">
                <div class="add-to-cart-overlay">
                    <button class="btn-primary" onclick="addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">Add to Bag</button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <div class="product-price">$${product.price.toLocaleString()}</div>
            </div>
        </div>
    `).join('');
    
    // Re-observe new elements
    initIntersectionObserver();
}

// Cart Logic
function initCart() {
    updateCartUI();
    
    const cartToggle = document.getElementById('cart-toggle');
    const closeCart = document.getElementById('close-cart');
    const cartDrawer = document.getElementById('cart-drawer');

    if (cartToggle) {
        cartToggle.addEventListener('click', () => cartDrawer.classList.add('open'));
    }
    if (closeCart) {
        closeCart.addEventListener('click', () => cartDrawer.classList.remove('open'));
    }
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    updateCartUI();
    document.getElementById('cart-drawer').classList.add('open');
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('aurelia_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const counts = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    counts.forEach(el => el.textContent = totalItems);

    const cartList = document.getElementById('cart-items-list');
    if (cartList) {
        if (cart.length === 0) {
            cartList.innerHTML = '<p style="text-align:center; padding: 2rem;">Your bag is empty.</p>';
        } else {
            cartList.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.imageUrl}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <h4>${item.name}</h4>
                        <p>$${item.price.toLocaleString()} x ${item.quantity}</p>
                        <button onclick="removeFromCart(${item.id})" style="background:none; border:none; color: #888; cursor:pointer; font-size: 0.7rem; text-decoration: underline;">Remove</button>
                    </div>
                </div>
            `).join('');
        }
    }

    const totalEl = document.getElementById('cart-total-amount');
    if (totalEl) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalEl.textContent = `$${total.toLocaleString()}`;
    }
}

// Chat Concierge
function initChat() {
    const fab = document.getElementById('chat-fab');
    const window = document.getElementById('chat-window');
    const close = document.getElementById('close-chat');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input-field');

    if (fab) {
        fab.addEventListener('click', () => window.classList.toggle('open'));
    }
    if (close) {
        close.addEventListener('click', () => window.classList.remove('open'));
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const msg = input.value.trim();
            if (!msg) return;

            appendMessage('user', msg);
            input.value = '';

            try {
                const response = await fetch(`${API_BASE_URL}/chat`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: msg })
                });
                const data = await response.json();
                appendMessage('ai', data.response);
            } catch (error) {
                appendMessage('ai', "I'm sorry, I'm having trouble connecting to our boutique servers.");
            }
        });
    }
}

function appendMessage(sender, text) {
    const container = document.getElementById('chat-messages');
    if (!container) return;

    const div = document.createElement('div');
    div.className = `message ${sender}`;
    div.textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// Contact Form
function initContactForm() {
    const form = document.getElementById('contact-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = {
            name: document.getElementById('contact-name').value,
            email: document.getElementById('contact-email').value,
            message: document.getElementById('contact-message').value
        };

        const submitBtn = form.querySelector('button');
        submitBtn.textContent = 'Sending...';

        try {
            const response = await fetch(`${API_BASE_URL}/contact-submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            alert(data.message);
            form.reset();
        } catch (error) {
            alert('Something went wrong. Please try again.');
        } finally {
            submitBtn.textContent = 'Send Inquiry';
        }
    });
}

// Checkout Logic
function initCheckout() {
    const form = document.getElementById('checkout-form');
    const summary = document.getElementById('order-summary');
    
    if (summary) {
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        summary.innerHTML = `
            <div style="margin-bottom: 2rem;">
                ${cart.map(item => `
                    <div style="display:flex; justify-content:space-between; margin-bottom: 0.5rem;">
                        <span>${item.name} x ${item.quantity}</span>
                        <span>$${(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                `).join('')}
            </div>
            <div style="border-top: 1px solid var(--gray); padding-top: 1rem; font-weight: 700; font-size: 1.2rem; display:flex; justify-content:space-between;">
                <span>Total</span>
                <span>$${total.toLocaleString()}</span>
            </div>
        `;
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const paymentData = {
            cart: cart,
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            cardNumber: document.getElementById('card-number').value,
            expiry: document.getElementById('card-expiry').value,
            cvv: document.getElementById('card-cvv').value
        };

        const btn = form.querySelector('button');
        btn.disabled = true;
        btn.textContent = 'Processing Secure Payment...';

        try {
            const response = await fetch(`${API_BASE_URL}/process-payment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentData)
            });
            const data = await response.json();
            
            // Show Success UI
            document.body.innerHTML = `
                <div style="height: 100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:var(--obsidian); color:var(--white);">
                    <h1 class="serif" style="font-size: 4rem; color:var(--gold); margin-bottom: 1rem;">${data.message}</h1>
                    <p style="letter-spacing: 0.2rem; margin-bottom: 2rem;">Order ID: ${data.transactionId}</p>
                    <p>An email confirmation has been sent to your registered address.</p>
                    <a href="index.html" class="btn-primary" style="margin-top: 2rem;">Back to Collection</a>
                </div>
            `;
            cart = [];
            saveCart();
        } catch (error) {
            alert('Payment failed. Please try again.');
            btn.disabled = false;
            btn.textContent = 'Complete Purchase';
        }
    });
}
