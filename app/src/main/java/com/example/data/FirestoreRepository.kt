package com.example.data

import android.content.Context
import com.example.R
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow

data class FirestoreProduct(
    val id: String = "",
    val name: String = "",
    val price: Double = 0.0,
    val originalPrice: Double = 0.0,
    val imageUrl: String = "",
    val category: String = "",
    val unit: String = "1 kg",
    val isActive: Boolean = true,
    val inStock: Boolean = true
)

data class FirestoreCategory(
    val id: String = "",
    val name: String = "",
    val iconEmoji: String = "🛍️",
    val imageUrl: String = ""
)

class FirestoreRepository(context: Context) {
    private val databaseId = context.getString(R.string.firestore_database_id)
    private val db = FirebaseFirestore.getInstance(databaseId)

    fun getProductsFlow(): Flow<List<FirestoreProduct>> = callbackFlow {
        val listener = db.collection("products")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                if (snapshot != null) {
                    val products = snapshot.documents.mapNotNull { doc ->
                        val data = doc.data ?: return@mapNotNull null
                        val name = (data["name"] as? String) ?: (data["title"] as? String) ?: "Product"
                        val price = (data["sellingPrice"] as? Number)?.toDouble() 
                            ?: (data["price"] as? Number)?.toDouble() 
                            ?: (data["mrp"] as? Number)?.toDouble() ?: 0.0
                        val originalPrice = (data["mrp"] as? Number)?.toDouble() 
                            ?: (data["originalPrice"] as? Number)?.toDouble() ?: price
                        val imageUrl = (data["imageUrl"] as? String) 
                            ?: (data["image"] as? String) 
                            ?: (data["photo"] as? String) ?: ""
                        val category = (data["category"] as? String) 
                            ?: (data["categoryId"] as? String) ?: "General"
                        val unit = (data["unit"] as? String) ?: "1 unit"
                        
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
                                category = category,
                                unit = unit,
                                isActive = isActive,
                                inStock = inStock
                            )
                        } else null
                    }
                    trySend(products)
                }
            }
        awaitClose { listener.remove() }
    }

    fun getCategoriesFlow(): Flow<List<FirestoreCategory>> = callbackFlow {
        val listener = db.collection("categories")
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(emptyList())
                    return@addSnapshotListener
                }
                if (snapshot != null) {
                    val categories = snapshot.documents.mapNotNull { doc ->
                        val data = doc.data ?: return@mapNotNull null
                        val name = (data["name"] as? String) ?: (data["title"] as? String) ?: "Category"
                        val iconEmoji = (data["iconEmoji"] as? String) ?: (data["emoji"] as? String) ?: "🛍️"
                        val imageUrl = (data["imageUrl"] as? String) ?: (data["image"] as? String) ?: ""
                        FirestoreCategory(
                            id = doc.id,
                            name = name,
                            iconEmoji = iconEmoji,
                            imageUrl = imageUrl
                        )
                    }
                    trySend(categories)
                }
            }
        awaitClose { listener.remove() }
    }
}
