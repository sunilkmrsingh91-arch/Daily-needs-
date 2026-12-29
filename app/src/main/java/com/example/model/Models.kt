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
    val fullName: String = "",
    val mobile: String = "",
    val email: String = ""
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

data class OrderItemModel(
    val productId: String = "",
    val productName: String = "",
    val imageUrl: String = "",
    val unitPrice: Double = 0.0,
    val quantity: Int = 1,
    val lineTotal: Double = 0.0
)

data class OrderModel(
    val orderId: String = "",
    val customerId: String = "",
    val customerName: String = "",
    val customerMobile: String = "",
    val fulfillmentType: String = "DELIVERY",
    val items: List<OrderItemModel> = emptyList(),
    val itemCount: Int = 0,
    val subtotal: Double = 0.0,
    val grandTotal: Double = 0.0,
    val paymentMethod: String = "COD",
    val paymentStatus: String = "PENDING",
    val orderStatus: String = "PENDING",
    val createdAt: Any? = null
)
