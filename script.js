// ============================================
// CART SYSTEM
// ============================================

let cart = [];

// Funções do Carrinho
function updateCartStorage() {
    localStorage.setItem('routineCart', JSON.stringify(cart));
    updateCartCounter();
    renderCart();
}

function updateCartCounter() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.innerText = totalItems;
        
        // Efeito visual ao adicionar item
        cartCount.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartCount.style.transform = 'scale(1)';
        }, 200);
    }
}

function addToCart(cardElement) {
    // Extrair dados do produto
    const id = parseInt(cardElement.dataset.id);
    const name = cardElement.dataset.name;
    let price = parseFloat(cardElement.dataset.price);
    const image = cardElement.dataset.image;
    
    // Verificar se o preço tem $ e remover
    if (isNaN(price) && typeof cardElement.dataset.price === 'string') {
        price = parseFloat(cardElement.dataset.price.replace('$', ''));
    }
    
    const product = { id, name, price, image };
    const existing = cart.find(item => item.id === id);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartStorage();
    openCartNotification();
    
    // Feedback visual no botão
    const btn = cardElement.querySelector('.btn-comprar');
    if (btn) {
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Added!';
        btn.style.background = '#27ae60';
        btn.style.color = 'white';
        
        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = '';
            btn.style.color = '';
        }, 1500);
    }
}

function openCartNotification() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.add('open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    
    if (sidebar && overlay) {
        sidebar.classList.remove('open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function removeCartItem(id) {
    const index = cart.findIndex(item => item.id === id);
    if (index !== -1) {
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
    }
    updateCartStorage();
}

function renderCart() {
    const container = document.getElementById('cartItemsContainer');
    const totalSpan = document.getElementById('cartTotalPrice');
    
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-msg">
                <i class="fas fa-box-open"></i>
                <p>Your cart is empty</p>
                <small>Add some products to get started!</small>
            </div>
        `;
        if (totalSpan) totalSpan.innerText = "$0.00";
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        html += `
            <div class="cart-item">
                <div class="cart-item-img">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">Quantity: ${item.quantity}</div>
                </div>
                <button class="cart-item-remove" data-id="${item.id}">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
    if (totalSpan) totalSpan.innerText = `$${total.toFixed(2)}`;
    
    // Adicionar eventos aos botões de remover
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = parseInt(btn.dataset.id);
            removeCartItem(id);
        });
    });
}

function loadSavedCart() {
    const saved = localStorage.getItem('routineCart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
            updateCartCounter();
            renderCart();
        } catch (e) {
            console.error('Error loading cart:', e);
            cart = [];
        }
    }
}

// ============================================
// PRODUCT BUTTONS
// ============================================

function initProductButtons() {
    const productCards = document.querySelectorAll('.produto-card');
    productCards.forEach(card => {
        const btn = card.querySelector('.btn-comprar');
        if (btn) {
            // Remover event listeners antigos para evitar duplicação
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(card);
            });
        }
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

function initEventListeners() {
    // Cart open/close
    const cartIcon = document.getElementById('cartIcon');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const overlay = document.getElementById('cartOverlay');
    
    if (cartIcon) {
        cartIcon.addEventListener('click', openCartNotification);
    }
    
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', closeCart);
    }
    
    if (overlay) {
        overlay.addEventListener('click', closeCart);
    }
    
    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
            
            // Atualizar estilo inline para responsividade
            if (navLinks.classList.contains('show')) {
                navLinks.style.display = 'flex';
            } else {
                if (window.innerWidth <= 768) {
                    navLinks.style.display = 'none';
                } else {
                    navLinks.style.display = 'flex';
                }
            }
        });
    }
    
    // Checkout button
    const checkoutBtn = document.getElementById('finalizarBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert("🛒 Your cart is empty! Add some products first.");
                return;
            }
            
            const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
            const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
            
            const confirmMessage = `✨ Order Summary ✨\n\nItems: ${itemCount}\nTotal: $${total.toFixed(2)}\n\nThanks for choosing My Routine!`;
            alert(confirmMessage);
            
            // Limpar carrinho após checkout
            cart = [];
            updateCartStorage();
            closeCart();
        });
    }
    
    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = document.getElementById('contactName')?.value.trim();
            const email = document.getElementById('contactEmail')?.value.trim();
            const message = document.getElementById('contactMsg')?.value.trim();
            
            if (name && email && message) {
                alert(`✨ Thanks ${name}! We'll help you build a better routine. We'll respond to ${email} within 24 hours.`);
                contactForm.reset();
            } else {
                alert("⚠️ Please fill in all fields before sending.");
            }
        });
    }
    
    // Smooth scroll para links de navegação
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Fechar menu mobile se estiver aberto
                if (navLinks && navLinks.classList.contains('show')) {
                    navLinks.classList.remove('show');
                    if (window.innerWidth <= 768) {
                        navLinks.style.display = 'none';
                    }
                }
            }
        });
    });
}

function adjustMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;
    
    if (window.innerWidth > 768) {
        navLinks.style.display = 'flex';
        navLinks.classList.remove('show');
    } else {
        if (!navLinks.classList.contains('show')) {
            navLinks.style.display = 'none';
        }
    }
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Carregar produtos e configurações
    initProductButtons();
    loadSavedCart();
    initEventListeners();
    adjustMobileMenu();
    
    // Garantir que os preços estão no formato correto
    document.querySelectorAll('.produto-card').forEach(card => {
        const priceElement = card.querySelector('.preco');
        if (priceElement && !card.dataset.price) {
            let price = priceElement.innerText.replace('$', '');
            card.dataset.price = parseFloat(price);
        }
    });
});

// Ajustar menu ao redimensionar
window.addEventListener('resize', adjustMobileMenu);

// Prevenir fechamento acidental do carrinho ao clicar dentro
document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('cartSidebar');
    const cartIcon = document.getElementById('cartIcon');
    
    if (sidebar && sidebar.classList.contains('open')) {
        if (!sidebar.contains(e.target) && !cartIcon?.contains(e.target)) {
            // Não fechar automaticamente para melhor UX
        }
    }
});

// ============================================
// DE-STRESS GAME (Bubble Click Game)
// ============================================

let score = 0;
let timeLeft = 30;
let gameActive = false;
let gameInterval = null;
let bubbleInterval = null;

const scoreElement = document.getElementById('score');
const timerElement = document.getElementById('timer');
const gameArea = document.getElementById('gameArea');
const resetBtn = document.getElementById('resetGameBtn');
const gameMessage = document.getElementById('gameMessage');

// ============================================
// CONTROLE DE TABS (Mostrar/Esconder Seções)
// ============================================

const homeSection = document.getElementById('homeSection');
const shopSection = document.getElementById('shopSection');
const aboutSection = document.getElementById('aboutSection');
const contactSection = document.getElementById('contactSection');
const gameSection = document.getElementById('gameSection');

// Função para mostrar apenas a seção do jogo
function showGameOnly() {
    // Esconder todas as seções principais
    if (homeSection) homeSection.classList.add('hidden-section');
    if (shopSection) shopSection.classList.add('hidden-section');
    if (aboutSection) aboutSection.classList.add('hidden-section');
    if (contactSection) contactSection.classList.add('hidden-section');
    
    // Mostrar o jogo
    if (gameSection) gameSection.style.display = 'block';
}

// Função para mostrar as seções normais e esconder o jogo
function showNormalSections() {
    // Mostrar as seções principais
    if (homeSection) homeSection.classList.remove('hidden-section');
    if (shopSection) shopSection.classList.remove('hidden-section');
    if (aboutSection) aboutSection.classList.remove('hidden-section');
    if (contactSection) contactSection.classList.remove('hidden-section');
    
    // Esconder o jogo
    if (gameSection) gameSection.style.display = 'none';
    
    // Parar o jogo se estiver ativo
    stopGame();
}

// Parar o jogo completamente
function stopGame() {
    gameActive = false;
    if (gameInterval) clearInterval(gameInterval);
    if (bubbleInterval) clearInterval(bubbleInterval);
    
    // Remover todas as bolhas
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => bubble.remove());
}

// ============================================
// FUNÇÕES DO JOGO
// ============================================

function updateScoreDisplay() {
    if (scoreElement) scoreElement.innerText = score;
}

function updateTimerDisplay() {
    if (timerElement) timerElement.innerText = timeLeft;
}

function createBubble() {
    if (!gameActive || !gameArea) return;
    
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    
    const size = Math.random() * 40 + 40;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    
    const maxX = gameArea.clientWidth - size - 10;
    const maxY = gameArea.clientHeight - size - 10;
    const x = Math.random() * maxX + 5;
    const y = Math.random() * maxY + 5;
    
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
    
    const emojis = ['😊', '🌸', '✨', '🕊️', '💙', '🧘', '🌿', '⭐'];
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
    bubble.innerText = randomEmoji;
    
    bubble.addEventListener('click', (e) => {
        e.stopPropagation();
        if (gameActive) {
            score++;
            updateScoreDisplay();
            bubble.remove();
        }
    });
    
    gameArea.appendChild(bubble);
    
    setTimeout(() => {
        if (bubble.parentNode && gameActive) {
            bubble.remove();
        }
    }, 3000);
}

function startGame() {
    if (gameInterval) clearInterval(gameInterval);
    if (bubbleInterval) clearInterval(bubbleInterval);
    
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => bubble.remove());
    
    gameActive = true;
    score = 0;
    timeLeft = 30;
    updateScoreDisplay();
    updateTimerDisplay();
    
    if (gameMessage) gameMessage.style.display = 'none';
    
    gameInterval = setInterval(() => {
        if (timeLeft > 0 && gameActive) {
            timeLeft--;
            updateTimerDisplay();
            
            if (timeLeft === 0) {
                endGame();
            }
        }
    }, 1000);
    
    bubbleInterval = setInterval(() => {
        if (gameActive && timeLeft > 0) {
            createBubble();
        }
    }, 800);
}

function endGame() {
    gameActive = false;
    
    if (gameInterval) clearInterval(gameInterval);
    if (bubbleInterval) clearInterval(bubbleInterval);
    
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => bubble.remove());
    
    if (gameMessage) {
        gameMessage.style.display = 'flex';
        let message = '';
        if (score >= 30) {
            message = `🎉 Amazing! ${score} points! You're a relaxation master! 🎉`;
        } else if (score >= 15) {
            message = `😊 Great job! ${score} points! Keep breathing and relaxing. 😊`;
        } else {
            message = `🌸 Nice try! ${score} points. Play again to relax more! 🌸`;
        }
        gameMessage.innerText = message;
    }
    
    if (resetBtn) {
        resetBtn.innerText = '🔄 Play Again';
    }
}

if (resetBtn) {
    resetBtn.addEventListener('click', () => {
        startGame();
    });
}

// ============================================
// CONFIGURAR OS CLICKS DO MENU
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Garantir que o jogo comece escondido
    if (gameSection) gameSection.style.display = 'none';
    
    if (gameMessage) {
        gameMessage.style.display = 'flex';
        gameMessage.innerText = 'Click "New Game" to start!';
    }
    
    // Pegar todos os links do menu
    const homeLink = document.querySelector('a[href="#home"]');
    const shopLink = document.querySelector('a[href="#shop"]');
    const aboutLink = document.querySelector('a[href="#about"]');
    const contactLink = document.querySelector('a[href="#contact"]');
    const gameLink = document.querySelector('a[href="#game"]');
    
    // Link HOME
    if (homeLink) {
        homeLink.addEventListener('click', (e) => {
            e.preventDefault();
            showNormalSections();
            document.querySelector('#homeSection')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Link SHOP
    if (shopLink) {
        shopLink.addEventListener('click', (e) => {
            e.preventDefault();
            showNormalSections();
            document.querySelector('#shopSection')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Link ABOUT
    if (aboutLink) {
        aboutLink.addEventListener('click', (e) => {
            e.preventDefault();
            showNormalSections();
            document.querySelector('#aboutSection')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Link CONTACT
    if (contactLink) {
        contactLink.addEventListener('click', (e) => {
            e.preventDefault();
            showNormalSections();
            document.querySelector('#contactSection')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Link GAME (De-stress)
    if (gameLink) {
        gameLink.addEventListener('click', (e) => {
            e.preventDefault();
            showGameOnly();
            // Scroll suave até o jogo
            document.querySelector('#gameSection')?.scrollIntoView({ behavior: 'smooth' });
        });
    }
});