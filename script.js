// Event listener ini memastikan kode JavaScript baru berjalan setelah seluruh elemen HTML dimuat.
document.addEventListener('DOMContentLoaded', () => {
    // --- Elemen DOM ---
    const productGrid = document.getElementById('product-grid');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const cartCount = document.getElementById('cart-count');
    const cartIcon = document.getElementById('cart-icon');
    const filterBtn = document.getElementById('filterBtn');
    const filterSection = document.getElementById('filterSection');
    const sortSelect = document.getElementById('sortSelect');
   
    // Elemen Modal Produk
    const modal = document.getElementById('productModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalImage = document.getElementById('modal-image');
    const modalCategory = document.getElementById('modal-category');
    const modalProductName = document.getElementById('modal-product-name');
    const modalPrice = document.getElementById('modal-price');
    const modalDescription = document.getElementById('modal-description');
    const modalAddToCartBtn = document.getElementById('modal-add-to-cart');
    const modalRating = document.getElementById('modal-rating');
    const modalWishlistBtn = document.getElementById('modal-wishlist');
    
    // Elemen Modal Keranjang
    const cartModal = document.getElementById('cartModal');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItems = document.getElementById('cart-items');
    const emptyCart = document.getElementById('empty-cart');
    const cartSummary = document.getElementById('cart-summary');
    const cartTotal = document.getElementById('cart-total');
    const checkoutForm = document.getElementById('checkout-form');
    
    const toastContainer = document.getElementById('toast-container');


    // --- State ---
    let products = [];
    let cart = [];
    let wishlist = [];
    let currentFilter = 'all';
    let currentSort = 'default';
    const API_URL = 'https://fakestoreapi.com/products';
    const STORE_WHATSAPP = '6283842922628'; // Nomor WhatsApp toko (ubah sesuai kebutuhan)


    // --- Functions ---


    /**
     * Mengambil produk dari Fake Store API
     */
    async function fetchProducts() {
        loader.style.display = 'block';
        productGrid.innerHTML = '';
        errorMessage.classList.add('hidden');
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            products = await response.json();
            
            // Tambahkan rating acak untuk setiap produk
            products = products.map(product => ({
                ...product,
                rating: {
                    rate: (Math.random() * 2 + 3).toFixed(1), // Rating antara 3.0 - 5.0
                    count: Math.floor(Math.random() * 100) + 10 // Jumlah review antara 10 - 110
                },
                discount: Math.random() > 0.7 ? Math.floor(Math.random() * 30) + 10 : 0 // Diskon 10-40% untuk 30% produk
            }));
            
            applyFiltersAndSort();
        } catch (error) {
            console.error("Gagal mengambil produk:", error);
            errorMessage.classList.remove('hidden');
        } finally {
            loader.style.display = 'none';
        }
    }


    /**
     * Menampilkan produk di dalam grid
     * @param {Array} productsToDisplay - Array objek produk
     */
    function displayProducts(productsToDisplay) {
        productGrid.innerHTML = ''; // Bersihkan produk sebelumnya
        
        if (productsToDisplay.length === 0) {
            productGrid.innerHTML = `
                <div class="col-span-full text-center py-10">
                    <i class="fas fa-search text-4xl text-gray-400 mb-4"></i>
                    <p class="text-gray-500">Tidak ada produk yang ditemukan dengan filter ini.</p>
                </div>
            `;
            return;
        }
        
        productsToDisplay.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card bg-white rounded-lg overflow-hidden flex flex-col cursor-pointer';
            productCard.dataset.productId = product.id;

            const discountedPrice = product.discount > 0 
                ? Math.round(product.price * (1 - product.discount/100) * 15000)
                : Math.round(product.price * 15000);
                
            const originalPrice = Math.round(product.price * 15000);

            productCard.innerHTML = `
                <div class="product-image-container relative p-4 bg-gray-50 h-48 flex items-center justify-center">
                    ${product.discount > 0 ? `<div class="discount-badge">-${product.discount}%</div>` : ''}
                    <img src="${product.image}" alt="${product.title}" class="max-h-full max-w-full object-contain">
                </div>
                <div class="p-4 border-t border-gray-100 flex flex-col flex-grow">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs text-purple-600 capitalize font-medium">${product.category}</span>
                        <div class="flex items-center">
                            <i class="fas fa-star text-yellow-400 text-xs"></i>
                            <span class="ml-1 text-xs text-gray-600">${product.rating.rate}</span>
                        </div>
                    </div>
                    <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow line-clamp-2">${product.title}</h3>
                    <div class="mt-4 flex justify-between items-center">
                        <div>
                            ${product.discount > 0 
                                ? `<p class="text-lg font-bold text-purple-600">Rp ${discountedPrice.toLocaleString('id-ID')}</p>
                                   <p class="text-sm text-gray-400 line-through">Rp ${originalPrice.toLocaleString('id-ID')}</p>`
                                : `<p class="text-lg font-bold text-purple-600">Rp ${originalPrice.toLocaleString('id-ID')}</p>`
                            }
                        </div>
                        <button class="add-to-cart-btn bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-full w-10 h-10 flex items-center justify-center transition-colors" data-product-id="${product.id}">
                            <i class="fas fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
    }
   
    /**
     * Menampilkan modal detail produk
     * @param {number} productId - ID produk yang akan ditampilkan
     */
    function showProductDetail(productId) {
        const product = products.find(p => p.id == productId);
        if (!product) return;

        const discountedPrice = product.discount > 0 
            ? Math.round(product.price * (1 - product.discount/100) * 15000)
            : Math.round(product.price * 15000);
            
        const originalPrice = Math.round(product.price * 15000);

        modalImage.src = product.image;
        modalCategory.textContent = product.category;
        modalProductName.textContent = product.title;
        
        if (product.discount > 0) {
            modalPrice.innerHTML = `
                <span class="text-3xl font-light text-purple-600">Rp ${discountedPrice.toLocaleString('id-ID')}</span>
                <span class="ml-2 text-lg text-gray-400 line-through">Rp ${originalPrice.toLocaleString('id-ID')}</span>
                <span class="ml-2 text-sm bg-red-100 text-red-600 px-2 py-1 rounded">-${product.discount}%</span>
            `;
        } else {
            modalPrice.innerHTML = `<span class="text-3xl font-light text-purple-600">Rp ${originalPrice.toLocaleString('id-ID')}</span>`;
        }
        
        modalDescription.textContent = product.description;
        modalRating.textContent = `${product.rating.rate} (${product.rating.count} ulasan)`;
        modalAddToCartBtn.dataset.productId = product.id;
        
        // Periksa apakah produk ada di wishlist
        if (wishlist.includes(productId)) {
            modalWishlistBtn.innerHTML = '<i class="fas fa-heart text-red-500"></i>';
        } else {
            modalWishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
        }
        modalWishlistBtn.dataset.productId = product.id;
       
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Mencegah scroll di latar belakang
    }


    /**
     * Menyembunyikan modal detail produk
     */
    function hideModal() {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }


    /**
     * Menampilkan modal keranjang
     */
    function showCart() {
        renderCartItems();
        cartModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }


    /**
     * Menyembunyikan modal keranjang
     */
    function hideCart() {
        cartModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }


    /**
     * Merender item-item di keranjang
     */
    function renderCartItems() {
        if (cart.length === 0) {
            emptyCart.classList.remove('hidden');
            cartSummary.classList.add('hidden');
            cartItems.innerHTML = '';
        } else {
            emptyCart.classList.add('hidden');
            cartSummary.classList.remove('hidden');
            
            cartItems.innerHTML = '';
            let total = 0;
            
            cart.forEach((item, index) => {
                const discountedPrice = item.discount > 0 
                    ? Math.round(item.price * (1 - item.discount/100) * 15000)
                    : Math.round(item.price * 15000);
                
                total += discountedPrice * item.quantity;
                
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <img src="${item.image}" alt="${item.title}" class="cart-item-image">
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.title}</div>
                        <div class="cart-item-price">Rp ${discountedPrice.toLocaleString('id-ID')}</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn quantity-decrease" data-index="${index}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="font-medium">${item.quantity}</span>
                        <button class="quantity-btn quantity-increase" data-index="${index}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="remove-item" data-index="${index}">
                        <i class="fas fa-trash"></i>
                    </button>
                `;
                cartItems.appendChild(cartItem);
            });
            
            cartTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
        }
    }


    /**
     * Menambahkan produk ke keranjang dan memperbarui UI
     * @param {number} productId - ID produk yang akan ditambahkan
     */
    function addToCart(productId) {
        const product = products.find(p => p.id == productId);
        if (!product) return;
        
        // Cek apakah produk sudah ada di keranjang
        const existingItemIndex = cart.findIndex(item => item.id == productId);
        
        if (existingItemIndex !== -1) {
            // Jika sudah ada, tambahkan quantity
            cart[existingItemIndex].quantity += 1;
            showToast(`Jumlah ${product.title.substring(0, 20)}... ditambahkan!`, 'success');
        } else {
            // Jika belum ada, tambahkan produk baru dengan quantity 1
            cart.push({
                ...product,
                quantity: 1
            });
            showToast(`${product.title.substring(0, 20)}... ditambahkan ke keranjang!`, 'success');
        }
        
        updateCartCounter();
    }


    /**
     * Mengubah quantity item di keranjang
     * @param {number} index - Index item di array cart
     * @param {number} change - Perubahan quantity (+1 atau -1)
     */
    function updateCartItemQuantity(index, change) {
        if (cart[index]) {
            cart[index].quantity += change;
            
            if (cart[index].quantity <= 0) {
                removeFromCart(index);
            } else {
                renderCartItems();
                updateCartCounter();
            }
        }
    }


    /**
     * Menghapus item dari keranjang
     * @param {number} index - Index item yang akan dihapus
     */
    function removeFromCart(index) {
        if (cart[index]) {
            const productName = cart[index].title.substring(0, 20);
            cart.splice(index, 1);
            renderCartItems();
            updateCartCounter();
            showToast(`${productName}... dihapus dari keranjang`, 'info');
        }
    }


    /**
     * Menambahkan atau menghapus produk dari wishlist
     * @param {number} productId - ID produk yang akan ditambahkan/dihapus
     */
    function toggleWishlist(productId) {
        const product = products.find(p => p.id == productId);
        if (!product) return;
        
        const index = wishlist.indexOf(productId);
        if (index === -1) {
            wishlist.push(productId);
            showToast(`${product.title.substring(0, 20)}... ditambahkan ke wishlist!`, 'success');
            modalWishlistBtn.innerHTML = '<i class="fas fa-heart text-red-500"></i>';
        } else {
            wishlist.splice(index, 1);
            showToast(`${product.title.substring(0, 20)}... dihapus dari wishlist!`, 'info');
            modalWishlistBtn.innerHTML = '<i class="far fa-heart"></i>';
        }
    }


    /**
     * Memperbarui tampilan counter keranjang
     */
    function updateCartCounter() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        
        // Animasi counter
        cartCount.classList.add('animate-pulse');
        setTimeout(() => {
            cartCount.classList.remove('animate-pulse');
        }, 500);
    }
   
    /**
     * Menampilkan notifikasi toast
     * @param {string} message - Pesan yang akan ditampilkan
     * @param {string} type - Jenis notifikasi (success, error, info)
     */
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        
        // Tentukan warna berdasarkan jenis notifikasi
        let bgColor = 'bg-gray-800';
        if (type === 'success') bgColor = 'bg-green-600';
        else if (type === 'error') bgColor = 'bg-red-600';
        else if (type === 'info') bgColor = 'bg-blue-600';
        
        toast.className = `toast-notification ${bgColor} text-white px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2`;
        
        // Tambahkan ikon berdasarkan jenis notifikasi
        let icon = 'fa-check-circle';
        if (type === 'error') icon = 'fa-exclamation-circle';
        else if (type === 'info') icon = 'fa-info-circle';
        
        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);

        // Hapus toast setelah 3 detik dengan animasi
        setTimeout(() => {
            toast.classList.add('hiding');
            setTimeout(() => {
                toast.remove();
            }, 500);
        }, 3000);
    }


    /**
     * Menerapkan filter dan sorting pada produk
     */
    function applyFiltersAndSort() {
        let filteredProducts = [...products];
        
        // Terapkan filter kategori
        if (currentFilter !== 'all') {
            filteredProducts = filteredProducts.filter(product => 
                product.category === currentFilter
            );
        }
        
        // Terapkan sorting
        switch (currentSort) {
            case 'price-asc':
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'name-asc':
                filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'name-desc':
                filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
                break;
        }
        
        displayProducts(filteredProducts);
    }


    /**
 * Memproses checkout dan mengirim pesan WhatsApp
 * @param {Event} e - Event submit form
 */
function processCheckout(e) {
    e.preventDefault();
    
    const name = document.getElementById('customer-name').value;
    const phone = document.getElementById('customer-phone').value;
    const address = document.getElementById('customer-address').value;
    const note = document.getElementById('customer-note').value;
    
    // Validasi nomor WhatsApp
    if (!phone.startsWith('08')) {
        showToast('Nomor WhatsApp harus dimulai dengan 08', 'error');
        return;
    }
    
    // Format nomor WhatsApp untuk link
    const formattedPhone = phone.replace(/^0/, '62');
    
    // Buat pesan WhatsApp dengan format yang aman dan menarik
    let message = `====================================\n`;
    message += `🛍️ PESANAN BARU - SHOPEASE 🛍️\n`;
    message += `====================================\n\n`;
    
    message += `Halo Tim ShopEase, ada pesanan baru! 🎉\n\n`;
    
    message += `------------------------------------\n`;
    message += `📋 DETAIL PESANAN\n`;
    message += `------------------------------------\n\n`;
    
    message += `👤 INFO PELANGGAN:\n`;
    message += `• Nama: ${name}\n`;
    message += `• WhatsApp: ${phone}\n`;
    message += `• Alamat: ${address}\n`;
    if (note) {
        message += `• Catatan: ${note}\n`;
    }
    
    message += `\n------------------------------------\n`;
    message += `📦 DAFTAR PRODUK:\n`;
    message += `------------------------------------\n\n`;
    
    let total = 0;
    cart.forEach((item, index) => {
        const originalPrice = Math.round(item.price * 15000);
        const discountedPrice = item.discount > 0 
            ? Math.round(item.price * (1 - item.discount/100) * 15000)
            : originalPrice;
        
        const subtotal = discountedPrice * item.quantity;
        total += subtotal;
        
        message += `${index + 1}. ${item.title}\n`;
        message += `   • Harga: Rp ${originalPrice.toLocaleString('id-ID')}\n`;
        message += `   • Jumlah: ${item.quantity} pcs\n`;
        
        if (item.discount > 0) {
            message += `   • Diskon: ${item.discount}%\n`;
            message += `   • Subtotal: Rp ${subtotal.toLocaleString('id-ID')} (termasuk diskon)\n`;
        } else {
            message += `   • Subtotal: Rp ${subtotal.toLocaleString('id-ID')}\n`;
        }
        
        message += `\n`;
    });
    
    message += `------------------------------------\n`;
    message += `💳 TOTAL PEMBAYARAN:\n`;
    message += `💰 Rp ${total.toLocaleString('id-ID')}\n`;
    message += `------------------------------------\n\n`;
    
    message += `Terima kasih sudah berbelanja di ShopEase! 🙏\n`;
    message += `Pesanan akan segera diproses. 🚀\n`;
    message += `Mohon konfirmasi ke pelanggan ya.`;
    
    // Buat link WhatsApp
    const whatsappUrl = `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
    
    // Tampilkan loading
    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.classList.add('checkout-loading');
    submitBtn.disabled = true;
    
    // Simulasi proses
    setTimeout(() => {
        // Reset button
        submitBtn.classList.remove('checkout-loading');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        
        // Buka WhatsApp
        window.open(whatsappUrl, '_blank');
        
        // Kosongkan keranjang
        cart = [];
        updateCartCounter();
        hideCart();
        
        // Tampilkan notifikasi
        showToast('Pesanan berhasil dikirim via WhatsApp!', 'success');
        
        // Reset form
        checkoutForm.reset();
    }, 1500);
}

    // --- Event Listeners ---


    // Toggle filter section
    filterBtn.addEventListener('click', () => {
        filterSection.classList.toggle('show');
    });


    // Filter kategori
    document.querySelectorAll('.category-filter').forEach(btn => {
        btn.addEventListener('click', () => {
            // Update UI
            document.querySelectorAll('.category-filter').forEach(b => {
                b.classList.remove('bg-purple-100', 'text-purple-700');
                b.classList.add('bg-gray-100', 'text-gray-700');
            });
            btn.classList.remove('bg-gray-100', 'text-gray-700');
            btn.classList.add('bg-purple-100', 'text-purple-700');
            
            // Update filter
            currentFilter = btn.dataset.category;
            applyFiltersAndSort();
        });
    });


    // Sorting
    sortSelect.addEventListener('change', () => {
        currentSort = sortSelect.value;
        applyFiltersAndSort();
    });


    // Buka modal keranjang
    cartIcon.addEventListener('click', showCart);


    // Menangani klik pada grid produk (untuk melihat detail atau menambah ke keranjang)
    productGrid.addEventListener('click', (e) => {
        const addToCartBtn = e.target.closest('.add-to-cart-btn');
        if (addToCartBtn) {
            const productId = addToCartBtn.dataset.productId;
            addToCart(productId);
            return; // Hentikan proses lebih lanjut
        }

        const card = e.target.closest('.product-card');
        if (card) {
            const productId = card.dataset.productId;
            showProductDetail(productId);
        }
    });
   
    // Menambah ke keranjang dari modal
    modalAddToCartBtn.addEventListener('click', () => {
         const productId = modalAddToCartBtn.dataset.productId;
         addToCart(productId);
    });


    // Toggle wishlist dari modal
    modalWishlistBtn.addEventListener('click', () => {
        const productId = modalWishlistBtn.dataset.productId;
        toggleWishlist(productId);
    });


    // Event untuk keranjang modal
    cartItems.addEventListener('click', (e) => {
        // Tombol quantity decrease
        const decreaseBtn = e.target.closest('.quantity-decrease');
        if (decreaseBtn) {
            const index = parseInt(decreaseBtn.dataset.index);
            updateCartItemQuantity(index, -1);
            return;
        }
        
        // Tombol quantity increase
        const increaseBtn = e.target.closest('.quantity-increase');
        if (increaseBtn) {
            const index = parseInt(increaseBtn.dataset.index);
            updateCartItemQuantity(index, 1);
            return;
        }
        
        // Tombol remove item
        const removeBtn = e.target.closest('.remove-item');
        if (removeBtn) {
            const index = parseInt(removeBtn.dataset.index);
            removeFromCart(index);
            return;
        }
    });


    // Checkout form
    checkoutForm.addEventListener('submit', processCheckout);


    // Event untuk menutup modal
    closeModalBtn.addEventListener('click', hideModal);
    closeCartBtn.addEventListener('click', hideCart);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });
    
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            hideCart();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (!modal.classList.contains('hidden')) {
                hideModal();
            } else if (!cartModal.classList.contains('hidden')) {
                hideCart();
            }
        }
    });


    // --- Pemuatan Awal ---
    fetchProducts();
});