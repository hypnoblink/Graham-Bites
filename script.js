// Initialize cart from LocalStorage (if it exists) or empty array
let cart = JSON.parse(localStorage.getItem('grahamBitesCart')) || [];

// Run update once on load to show saved items
document.addEventListener('DOMContentLoaded', updateCartUI);

function toggleCart() {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('overlay');
    sidebar.classList.toggle('open');
    overlay.style.display = sidebar.classList.contains('open') ? 'block' : 'none';
}

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name: name, price: price, quantity: 1 });
    }
    saveAndUpdate();
    if(!document.getElementById('cart-sidebar').classList.contains('open')) toggleCart();
}

function updateQuantity(name, delta) {
    const item = cart.find(i => i.name === name);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeItem(name);
        } else {
            saveAndUpdate();
        }
    }
}

function removeItem(name) {
    cart = cart.filter(item => item.name !== name);
    saveAndUpdate();
}

function clearCart() {
    if(confirm("Empty your cart?")) {
        cart = [];
        saveAndUpdate();
    }
}

// Saves to browser memory so refresh doesn't delete it
function saveAndUpdate() {
    localStorage.setItem('grahamBitesCart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    const countLabel = document.getElementById('cart-count');
    const totalLabel = document.getElementById('cart-total');
    
    container.innerHTML = '';
    let total = 0;
    let itemsCount = 0;

    cart.forEach(item => {
        total += item.quantity * item.price;
        itemsCount += item.quantity;
        
        container.innerHTML += `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>₱${item.price * item.quantity}</p>
                </div>
                <div class="item-actions">
                    <div class="item-controls">
                        <button onclick="updateQuantity('${item.name}', -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity('${item.name}', 1)">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeItem('${item.name}')" title="Remove Item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        `;
    });

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:20px; color:#888;">Your cart is empty!</p>';
    }
    
    countLabel.innerText = itemsCount;
    totalLabel.innerText = total;
}






function placeOrder() {
    if (cart.length === 0) return alert("Your cart is empty!");

    const receiptDetails = document.getElementById('receipt-details');
    const receiptTotal = document.getElementById('receipt-total');
    let total = 0;
    
    // Clear previous receipt
    receiptDetails.innerHTML = '';

    // Build the list of items
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        receiptDetails.innerHTML += `
            <div class="receipt-item">
                <span>${item.quantity}x ${item.name}</span>
                <span>₱${itemTotal}</span>
            </div>
        `;
    });

    // Set final total
    receiptTotal.innerText = `Total Amount: ₱${total}`;

    // Show the modal and hide the cart
    document.getElementById('order-modal').style.display = "block";
    toggleCart(); 
}

function closeModal() {
    document.getElementById('order-modal').style.display = "none";
    // Clear cart only AFTER they close the receipt
    cart = [];
    saveAndUpdate();
}




// Add this at the bottom of your script.js
function addFromDropdown() {
    const select = document.getElementById('flavor-select');
    const quantityInput = document.getElementById('quantity-input');
    
    const flavorName = select.value;
    const price = parseInt(select.options[select.selectedIndex].getAttribute('data-price'));
    const quantity = parseInt(quantityInput.value);

    // Loop to add based on quantity
    for(let i = 0; i < quantity; i++) {
        addToCart(flavorName, price);
    }
    
    // Reset quantity back to 1 after adding
    quantityInput.value = 1;
}