package com.example.data

import android.content.Context
import com.example.model.CartItem
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await

data class FirestoreProduct(
    val id: String = "",
    val name: String = "",
    val price: Double = 0.0,
    val originalPrice: Double = 0.0,
    val imageUrl: String = "",
    val categoryId: String = "",
    val isActive: Boolean = true,
    val inStock: Boolean = true
)

data class FirestoreCategory(
    val id: String = "",
    val name: String = "",
    val iconEmoji: String = "🛍️",
    val imageUrl: String = ""
)

data class FirestoreAddress(
    val houseNumber: String = "",
    val street: String = "",
    val villageOrTown: String = "",
    val district: String = "",
    val state: String = "",
    val pincode: String = "",
    val landmark: String = ""
)

class FirestoreRepository(context: Context) {
    private val db = FirebaseFirestore.getInstance()

    fun getProductsFlow(): Flow<Result<List<FirestoreProduct>>> = callbackFlow {
        val listener = db.collection("products")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(Result.failure(error))
                    return@addSnapshotListener
                }
                if (snapshot != null) {
                    val products = snapshot.documents.mapNotNull { doc ->
                        val data = doc.data ?: return@mapNotNull null
                        val name = (data["name"] as? String) ?: (data["title"] as? String) ?: return@mapNotNull null
                        val price = (data["price"] as? Number)?.toDouble() 
                            ?: (data["sellingPrice"] as? Number)?.toDouble() 
                            ?: (data["mrp"] as? Number)?.toDouble() ?: 0.0
                        val originalPrice = (data["mrp"] as? Number)?.toDouble() 
                            ?: (data["originalPrice"] as? Number)?.toDouble() ?: price
                        val imageUrl = (data["imageUrl"] as? String) 
                            ?: (data["image"] as? String) ?: ""
                        val categoryId = (data["categoryId"] as? String) 
                            ?: (data["category"] as? String) ?: ""
                        
                        val isActive = when (val active = data["isActive"] ?: data["active"]) {
                            is Boolean -> active
                            is String -> active.lowercase() == "true" || active.lowercase() == "active"
                            else -> true
                        }
                        
                        val stockVal = data["stock"] ?: data["inStock"] ?: data["available"] ?: data["quantity"]
                        val inStock = when (stockVal) {
                            is Boolean -> stockVal
                            is Number -> stockVal.toInt() > 0
                            is String -> stockVal.lowercase() != "false" && stockVal.lowercase() != "out of stock"
                            else -> true
                        }

                        if (isActive) {
                            FirestoreProduct(
                                id = doc.id,
                                name = name,
                                price = price,
                                originalPrice = originalPrice,
                                imageUrl = imageUrl,
                                categoryId = categoryId,
                                isActive = isActive,
                                inStock = inStock
                            )
                        } else null
                    }
                    trySend(Result.success(products))
                }
            }
        awaitClose { listener.remove() }
    }

    fun getCategoriesFlow(): Flow<Result<List<FirestoreCategory>>> = callbackFlow {
        val listener = db.collection("categories")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(Result.failure(error))
                    return@addSnapshotListener
                }
                if (snapshot != null) {
                    val categories = snapshot.documents.mapNotNull { doc ->
                        val data = doc.data ?: return@mapNotNull null
                        val name = (data["name"] as? String) ?: (data["title"] as? String) ?: doc.id
                        val iconEmoji = (data["iconEmoji"] as? String) ?: (data["emoji"] as? String) ?: "🛍️"
                        val imageUrl = (data["imageUrl"] as? String) ?: (data["image"] as? String) ?: ""
                        FirestoreCategory(
                            id = doc.id,
                            name = name,
                            iconEmoji = iconEmoji,
                            imageUrl = imageUrl
                        )
                    }
                    trySend(Result.success(categories))
                }
            }
        awaitClose { listener.remove() }
    }

    suspend fun placeOrder(
        customerName: String,
        customerMobile: String,
        fulfillmentType: String,
        deliveryAddress: FirestoreAddress?,
        items: List<CartItem>,
        subtotal: Double
    ): Result<String> {
        val orderId = "ORD-" + System.currentTimeMillis() + "-" + (1000..9999).random()
        val orderMap = hashMapOf<String, Any?>(
            "orderId" to orderId,
            "customerId" to "guest_customer",
            "customerName" to customerName,
            "customerMobile" to customerMobile,
            "fulfillmentType" to fulfillmentType,
            "deliveryAddress" to if (fulfillmentType == "DELIVERY" && deliveryAddress != null) {
                hashMapOf(
                    "houseNumber" to deliveryAddress.houseNumber,
                    "street" to deliveryAddress.street,
                    "villageOrTown" to deliveryAddress.villageOrTown,
                    "district" to deliveryAddress.district,
                    "state" to deliveryAddress.state,
                    "pincode" to deliveryAddress.pincode,
                    "landmark" to deliveryAddress.landmark
                )
            } else {
                null as Any?
            },
            "items" to items.map { cartItem ->
                hashMapOf(
                    "productId" to cartItem.product.id,
                    "productName" to cartItem.product.name,
                    "imageUrl" to cartItem.product.imageUrl,
                    "unitPrice" to cartItem.product.price,
                    "quantity" to cartItem.quantity,
                    "lineTotal" to (cartItem.product.price * cartItem.quantity)
                )
            },
            "itemCount" to items.sumOf { it.quantity },
            "subtotal" to subtotal,
            "deliveryFee" to 0.0,
            "grandTotal" to subtotal,
            "paymentMethod" to "COD",
            "paymentStatus" to "PENDING",
            "orderStatus" to "PLACED",
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )

        return try {
            db.collection("orders").document(orderId).set(orderMap).await()
            Result.success(orderId)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
