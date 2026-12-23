package com.example.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.FirestoreRepository
import com.example.data.FirestoreProduct
import com.example.data.FirestoreCategory
import com.example.model.CartItem
import com.example.model.Product
import com.example.model.Category
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class DailyNeedsViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = FirestoreRepository(application)

    private val _firestoreCategories = MutableStateFlow<List<FirestoreCategory>>(emptyList())
    private val _firestoreProducts = MutableStateFlow<List<FirestoreProduct>>(emptyList())

    val categories: StateFlow<List<Category>> = combine(_firestoreCategories) { firestoreCatsList ->
        val firestoreCats = firestoreCatsList.firstOrNull() ?: emptyList()
        if (firestoreCats.isEmpty()) {
            com.example.data.SampleData.categories
        } else {
            firestoreCats.map { cat ->
                Category(id = cat.id, name = cat.name, iconEmoji = cat.iconEmoji, itemCount = 15)
            }
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), com.example.data.SampleData.categories)

    val products: StateFlow<List<Product>> = combine(_firestoreProducts) { firestoreProdsList ->
        val firestoreProds = firestoreProdsList.firstOrNull() ?: emptyList()
        if (firestoreProds.isEmpty()) {
            com.example.data.SampleData.products
        } else {
            firestoreProds.map { prod ->
                Product(
                    id = prod.id,
                    name = prod.name,
                    categoryId = prod.category,
                    price = prod.price,
                    originalPrice = prod.originalPrice,
                    unit = prod.unit,
                    inStock = prod.inStock,
                    rating = 4.5,
                    badge = if (!prod.inStock) "अभी उपलब्ध नहीं है" else null,
                    imageUrl = prod.imageUrl
                )
            }
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), com.example.data.SampleData.products)

    val isLoading = MutableStateFlow(true)
    val errorMessage = MutableStateFlow<String?>(null)

    private val _cartItems = MutableStateFlow<List<CartItem>>(emptyList())
    val cartItems: StateFlow<List<CartItem>> = _cartItems.asStateFlow()

    private val _selectedCategory = MutableStateFlow<String?>(null)
    val selectedCategory: StateFlow<String?> = _selectedCategory.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    init {
        loadData()
    }

    fun loadData() {
        viewModelScope.launch {
            isLoading.value = true
            try {
                repository.getCategoriesFlow().collect { cats ->
                    _firestoreCategories.value = cats
                }
            } catch (e: Exception) {
                errorMessage.value = e.localizedMessage
            }
        }
        viewModelScope.launch {
            try {
                repository.getProductsFlow().collect { prods ->
                    _firestoreProducts.value = prods
                    isLoading.value = false
                }
            } catch (e: Exception) {
                errorMessage.value = e.localizedMessage
                isLoading.value = false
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

    fun getCartItemQuantity(productId: String): Int {
        return _cartItems.value.find { item -> item.product.id == productId }?.quantity ?: 0
    }

    val cartTotalCount: Int
        get() = _cartItems.value.sumOf { it.quantity }

    val cartSubtotal: Double
        get() = _cartItems.value.sumOf { it.product.price * it.quantity }
}
