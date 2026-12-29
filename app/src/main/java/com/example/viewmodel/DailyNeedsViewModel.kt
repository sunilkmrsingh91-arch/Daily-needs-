package com.example.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.FirestoreRepository
import com.example.data.FirestoreAddress
import com.example.model.CartItem
import com.example.model.Product
import com.example.model.Category
import com.example.model.CustomerProfile
import com.example.model.DeliveryAddress
import com.example.model.OrderModel
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class DailyNeedsViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = FirestoreRepository(application)
    private val auth = FirebaseAuth.getInstance()

    private val _currentUser = MutableStateFlow<FirebaseUser?>(auth.currentUser)
    val currentUser: StateFlow<FirebaseUser?> = _currentUser.asStateFlow()

    private val _categories = MutableStateFlow<List<Category>>(emptyList())
    val categories: StateFlow<List<Category>> = _categories.asStateFlow()

    private val _products = MutableStateFlow<List<Product>>(emptyList())
    val products: StateFlow<List<Product>> = _products.asStateFlow()

    private val _orders = MutableStateFlow<List<OrderModel>>(emptyList())
    val orders: StateFlow<List<OrderModel>> = _orders.asStateFlow()

    private val _isLoading = MutableStateFlow(true)
    val isLoading: StateFlow<Boolean> = _isLoading.asStateFlow()

    private val _errorMessage = MutableStateFlow<String?>(null)
    val errorMessage: StateFlow<String?> = _errorMessage.asStateFlow()

    private val _cartItems = MutableStateFlow<List<CartItem>>(emptyList())
    val cartItems: StateFlow<List<CartItem>> = _cartItems.asStateFlow()

    private val _selectedCategory = MutableStateFlow<String?>(null)
    val selectedCategory: StateFlow<String?> = _selectedCategory.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    // Customer Profile state
    private val _customerProfile = MutableStateFlow(CustomerProfile())
    val customerProfile: StateFlow<CustomerProfile> = _customerProfile.asStateFlow()

    // Saved Delivery Addresses state
    private val _addresses = MutableStateFlow<List<DeliveryAddress>>(emptyList())
    val addresses: StateFlow<List<DeliveryAddress>> = _addresses.asStateFlow()

    init {
        loadData()
        ensureAuthentication()
    }

    private fun ensureAuthentication() {
        val user = auth.currentUser
        if (user != null) {
            _currentUser.value = user
            loadUserData(user.uid)
        } else {
            auth.signInAnonymously().addOnCompleteListener { task ->
                if (task.isSuccessful) {
                    task.result?.user?.let { anonUser ->
                        _currentUser.value = anonUser
                        loadUserData(anonUser.uid)
                    }
                } else {
                    _errorMessage.value = "Authentication failed: ${task.exception?.localizedMessage}"
                }
            }
        }
    }

    fun loadData() {
        viewModelScope.launch {
            _isLoading.value = true
            _errorMessage.value = null

            launch {
                repository.getCategoriesFlow().collect { result ->
                    result.fold(
                        onSuccess = { firestoreCats ->
                            val mappedCats = firestoreCats.map { cat ->
                                Category(id = cat.id, name = cat.name, iconEmoji = cat.iconEmoji, itemCount = 0)
                            }
                            _categories.value = mappedCats
                        },
                        onFailure = { _ -> }
                    )
                }
            }

            launch {
                repository.getProductsFlow().collect { result ->
                    _isLoading.value = false
                    result.fold(
                        onSuccess = { firestoreProds ->
                            _errorMessage.value = null
                            val mappedProds = firestoreProds.map { prod ->
                                Product(
                                    id = prod.id,
                                    name = prod.name,
                                    categoryId = prod.categoryId,
                                    price = prod.price,
                                    originalPrice = prod.originalPrice,
                                    unit = "1 unit",
                                    inStock = prod.inStock,
                                    rating = 4.5,
                                    badge = if (!prod.inStock) "अभी उपलब्ध नहीं है" else null,
                                    imageUrl = prod.imageUrl
                                )
                            }
                            _products.value = mappedProds
                        },
                        onFailure = { err ->
                            _errorMessage.value = err.localizedMessage ?: "Failed to connect to Firestore."
                            _products.value = emptyList()
                        }
                    )
                }
            }
        }
    }

    fun loadUserData(uid: String) {
        viewModelScope.launch {
            val profile = repository.getCustomerProfile(uid)
            if (profile != null) {
                _customerProfile.value = profile
            }
            val loadedAddresses = repository.getAddresses(uid)
            _addresses.value = loadedAddresses

            launch {
                repository.getOrdersFlow(uid).collect { result ->
                    result.fold(
                        onSuccess = { userOrders ->
                            _orders.value = userOrders
                        },
                        onFailure = { _ -> }
                    )
                }
            }
        }
    }

    fun updateProfile(name: String, mobile: String, email: String) {
        _customerProfile.update { it.copy(fullName = name, mobile = mobile, email = email) }
        val user = auth.currentUser
        if (user != null) {
            viewModelScope.launch {
                repository.saveCustomerProfile(user.uid, _customerProfile.value)
            }
        }
    }

    fun addAddress(address: DeliveryAddress) {
        _addresses.update { current ->
            val newList = if (address.isDefault || current.isEmpty()) {
                current.map { it.copy(isDefault = false) }
            } else {
                current
            }
            newList + address.copy(isDefault = address.isDefault || current.isEmpty())
        }
        val user = auth.currentUser
        if (user != null) {
            viewModelScope.launch {
                repository.saveAddress(user.uid, address)
            }
        }
    }

    fun updateAddress(updated: DeliveryAddress) {
        _addresses.update { current ->
            val newList = if (updated.isDefault) {
                current.map { if (it.id == updated.id) updated else it.copy(isDefault = false) }
            } else {
                current.map { if (it.id == updated.id) updated else it }
            }
            newList
        }
        val user = auth.currentUser
        if (user != null) {
            viewModelScope.launch {
                repository.saveAddress(user.uid, updated)
            }
        }
    }

    fun deleteAddress(id: String) {
        _addresses.update { current ->
            val filtered = current.filter { it.id != id }
            if (filtered.none { it.isDefault } && filtered.isNotEmpty()) {
                filtered.mapIndexed { index, addr -> if (index == 0) addr.copy(isDefault = true) else addr }
            } else {
                filtered
            }
        }
        val user = auth.currentUser
        if (user != null) {
            viewModelScope.launch {
                repository.deleteAddress(user.uid, id)
            }
        }
    }

    fun setDefaultAddress(id: String) {
        _addresses.update { current ->
            current.map { it.copy(isDefault = it.id == id) }
        }
        val user = auth.currentUser
        if (user != null) {
            viewModelScope.launch {
                _addresses.value.forEach { addr ->
                    repository.saveAddress(user.uid, addr)
                }
            }
        }
    }

    fun selectCategory(categoryId: String?) {
        _selectedCategory.update { if (it == categoryId) null else categoryId }
    }

    fun setSearchQuery(query: String) {
        _searchQuery.update { query }
    }

    fun addToCart(product: Product) {
        if (!product.inStock) return
        _cartItems.update { currentList ->
            val existingIndex = currentList.indexOfFirst { it.product.id == product.id }
            if (existingIndex >= 0) {
                currentList.mapIndexed { index, item ->
                    if (index == existingIndex) item.copy(quantity = item.quantity + 1) else item
                }
            } else {
                currentList + CartItem(product = product, quantity = 1)
            }
        }
    }

    fun removeFromCart(productId: String) {
        _cartItems.update { currentList ->
            currentList.mapNotNull { item ->
                if (item.product.id == productId) {
                    if (item.quantity > 1) item.copy(quantity = item.quantity - 1) else null
                } else {
                    item
                }
            }
        }
    }

    fun clearCart() {
        _cartItems.value = emptyList()
    }

    fun getCartItemQuantity(productId: String): Int {
        return _cartItems.value.find { item -> item.product.id == productId }?.quantity ?: 0
    }

    val cartTotalCount: Int
        get() = _cartItems.value.sumOf { item -> item.quantity }

    val cartSubtotal: Double
        get() = _cartItems.value.sumOf { item -> item.product.price * item.quantity }

    suspend fun placeOrder(
        customerName: String,
        customerMobile: String,
        fulfillmentType: String,
        selectedAddressId: String
    ): Result<String> {
        val user = auth.currentUser
        if (user == null) {
            return Result.failure(Exception("Authentication session missing. Please wait a moment and try again."))
        }

        val cart = _cartItems.value
        if (cart.isEmpty()) return Result.failure(Exception("Cart is empty"))

        val address = _addresses.value.find { it.id == selectedAddressId }
        if (fulfillmentType == "delivery" && address == null) {
            return Result.failure(Exception("Please select a valid saved delivery address."))
        }

        val firestoreAddress = address?.let {
            FirestoreAddress(
                houseNumber = it.houseNumber,
                street = it.street,
                villageOrTown = it.villageOrTown,
                district = it.district,
                state = it.state,
                pincode = it.pincode,
                landmark = it.landmark
            )
        }

        val result = repository.placeOrder(
            uid = user.uid,
            customerName = customerName,
            customerMobile = customerMobile,
            fulfillmentType = if (fulfillmentType == "delivery") "DELIVERY" else "PICKUP",
            deliveryAddress = firestoreAddress,
            items = cart
        )

        if (result.isSuccess) {
            clearCart()
        }
        return result
    }
}
