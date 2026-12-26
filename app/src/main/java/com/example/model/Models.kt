package com.example.model

data class Category(
    val id: String,
    val name: String,
    val iconEmoji: String,
    val itemCount: Int
)

data class Product(
    val id: String,
    val name: String,
    val categoryId: String,
    val price: Double,
    val originalPrice: Double,
    val unit: String,
    val inStock: Boolean,
    val rating: Double,
    val badge: String? = null,
    val imageUrl: String = ""
)

data class CartItem(
    val product: Product,
    val quantity: Int
)

data class CustomerProfile(
    val fullName: String = "Rajesh Kumar",
    val mobile: String = "9876543210",
    val email: String = "rajesh.kumar@example.com"
)

data class DeliveryAddress(
    val id: String,
    val houseNumber: String,
    val street: String,
    val villageOrTown: String,
    val district: String,
    val state: String,
    val pincode: String,
    val landmark: String = "",
    val isDefault: Boolean = false
)
