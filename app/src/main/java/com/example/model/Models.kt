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
