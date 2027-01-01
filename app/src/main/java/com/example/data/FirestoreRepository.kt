package com.example.data

import android.content.Context
import com.example.model.CartItem
import com.example.model.CustomerProfile
import com.example.model.DeliveryAddress
import com.example.model.OrderItemModel
import com.example.model.OrderModel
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
                        
                        val isActive = when (val active = data["isActive"] ?: data["active"] ?: data["active"]) {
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

    fun getOrdersFlow(uid: String): Flow<Result<List<OrderModel>>> = callbackFlow {
        val listener = db.collection("orders")
            .whereEqualTo("customerId", uid)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    trySend(Result.failure(error))
                    return@addSnapshotListener
                }
                if (snapshot != null) {
                    val orders = snapshot.documents.mapNotNull { doc ->
                        val data = doc.data ?: return@mapNotNull null
                        val orderId = data["orderId"] as? String ?: doc.id
                        val customerId = data["customerId"] as? String ?: ""
                        val customerName = (data["customerName"] as? String) ?: (data["customer"] as? String) ?: ""
                        val customerMobile = (data["customerMobile"] as? String) ?: (data["phone"] as? String) ?: ""
                        val fulfillmentType = (data["fulfillmentType"] as? String) ?: (data["orderType"] as? String) ?: "DELIVERY"
                        val subtotal = (data["subtotal"] as? Number)?.toDouble() ?: 0.0
                        val grandTotal = (data["grandTotal"] as? Number)?.toDouble() ?: (data["totalAmount"] as? Number)?.toDouble() ?: subtotal
                        val paymentMethod = data["paymentMethod"] as? String ?: "COD"
                        val paymentStatus = data["paymentStatus"] as? String ?: "PENDING"
                        val rawStatus1 = data["status"] as? String
                        val rawStatus2 = data["orderStatus"] as? String
                        val rawStatus3 = data["order_status"] as? String
                        val rawStatus4 = data["deliveryStatus"] as? String
                        val rawStatus5 = data["state"] as? String

                        val orderStatus = listOfNotNull(rawStatus1, rawStatus2, rawStatus3, rawStatus4, rawStatus5)
                            .firstOrNull { it.isNotBlank() && it.uppercase() != "PENDING" && it.uppercase() != "PLACED" }
                            ?: rawStatus1 
                            ?: rawStatus2 
                            ?: "PENDING"
                        val createdAt = data["createdAt"]

                        val itemsList = (data["items"] as? List<*>)?.mapNotNull { itemMap ->
                            val map = itemMap as? Map<*, *> ?: return@mapNotNull null
                            OrderItemModel(
                                productId = map["productId"] as? String ?: "",
                                productName = (map["productName"] as? String) ?: (map["name"] as? String) ?: "",
                                imageUrl = map["imageUrl"] as? String ?: "",
                                unitPrice = (map["unitPrice"] as? Number)?.toDouble() ?: (map["price"] as? Number)?.toDouble() ?: 0.0,
                                quantity = (map["quantity"] as? Number)?.toInt() ?: 1,
                                lineTotal = (map["lineTotal"] as? Number)?.toDouble() ?: (map["total"] as? Number)?.toDouble() ?: 0.0
                            )
                        } ?: emptyList()

                        OrderModel(
                            orderId = orderId,
                            customerId = customerId,
                            customerName = customerName,
                            customerMobile = customerMobile,
                            fulfillmentType = fulfillmentType,
                            items = itemsList,
                            itemCount = itemsList.sumOf { it.quantity },
                            subtotal = subtotal,
                            grandTotal = grandTotal,
                            paymentMethod = paymentMethod,
                            paymentStatus = paymentStatus,
                            orderStatus = orderStatus,
                            createdAt = createdAt
                        )
                    }
                    trySend(Result.success(orders))
                }
            }
        awaitClose { listener.remove() }
    }

    suspend fun getCustomerProfile(uid: String): CustomerProfile? {
        return try {
            val doc = db.collection("customers").document(uid).get().await()
            if (doc.exists()) {
                val data = doc.data
                CustomerProfile(
                    fullName = data?.get("fullName") as? String ?: "",
                    mobile = data?.get("mobile") as? String ?: "",
                    email = data?.get("email") as? String ?: ""
                )
            } else null
        } catch (e: Exception) {
            null
        }
    }

    suspend fun saveCustomerProfile(uid: String, profile: CustomerProfile) {
        try {
            val map = hashMapOf(
                "fullName" to profile.fullName,
                "mobile" to profile.mobile,
                "email" to profile.email,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            db.collection("customers").document(uid).set(map, com.google.firebase.firestore.SetOptions.merge()).await()
        } catch (_: Exception) {}
    }

    suspend fun getAddresses(uid: String): List<DeliveryAddress> {
        return try {
            val snapshot = db.collection("customers").document(uid).collection("addresses").get().await()
            snapshot.documents.mapNotNull { doc ->
                val data = doc.data ?: return@mapNotNull null
                DeliveryAddress(
                    id = doc.id,
                    houseNumber = data["houseNumber"] as? String ?: "",
                    street = data["street"] as? String ?: "",
                    villageOrTown = data["villageOrTown"] as? String ?: "",
                    district = data["district"] as? String ?: "",
                    state = data["state"] as? String ?: "",
                    pincode = data["pincode"] as? String ?: "",
                    landmark = data["landmark"] as? String ?: "",
                    isDefault = data["isDefault"] as? Boolean ?: false
                )
            }
        } catch (e: Exception) {
            emptyList()
        }
    }

    suspend fun saveAddress(uid: String, address: DeliveryAddress) {
        try {
            val map = hashMapOf(
                "houseNumber" to address.houseNumber,
                "street" to address.street,
                "villageOrTown" to address.villageOrTown,
                "district" to address.district,
                "state" to address.state,
                "pincode" to address.pincode,
                "landmark" to address.landmark,
                "isDefault" to address.isDefault,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            db.collection("customers").document(uid).collection("addresses").document(address.id).set(map).await()
        } catch (_: Exception) {}
    }

    suspend fun deleteAddress(uid: String, addressId: String) {
        try {
            db.collection("customers").document(uid).collection("addresses").document(addressId).delete().await()
        } catch (_: Exception) {}
    }

    suspend fun placeOrder(
        uid: String,
        customerName: String,
        customerMobile: String,
        fulfillmentType: String,
        deliveryAddress: FirestoreAddress?,
        items: List<CartItem>
    ): Result<String> {
        var recalculatedSubtotal = 0.0
        val verifiedItems = mutableListOf<HashMap<String, Any?>>()

        for (cartItem in items) {
            val productDocRef = db.collection("products").document(cartItem.product.id)
            val productDoc = try { productDocRef.get().await() } catch (e: Exception) { null }

            if (productDoc == null || !productDoc.exists()) {
                return Result.failure(Exception("Product ${cartItem.product.name} no longer exists."))
            }

            val data = productDoc.data ?: emptyMap()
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

            if (!isActive || !inStock) {
                return Result.failure(Exception("Product ${cartItem.product.name} is currently out of stock or inactive."))
            }

            val serverPrice = (data["price"] as? Number)?.toDouble()
                ?: (data["sellingPrice"] as? Number)?.toDouble()
                ?: (data["mrp"] as? Number)?.toDouble()
                ?: cartItem.product.price

            val lineTotal = serverPrice * cartItem.quantity
            recalculatedSubtotal += lineTotal

            verifiedItems.add(
                hashMapOf(
                    "productId" to cartItem.product.id,
                    "productName" to cartItem.product.name,
                    "name" to cartItem.product.name,
                    "imageUrl" to cartItem.product.imageUrl,
                    "unitPrice" to serverPrice,
                    "price" to serverPrice,
                    "quantity" to cartItem.quantity,
                    "lineTotal" to lineTotal,
                    "total" to lineTotal
                )
            )
        }

        val readableAddress = if (fulfillmentType == "DELIVERY" && deliveryAddress != null) {
            "${deliveryAddress.houseNumber}, ${deliveryAddress.street}, ${deliveryAddress.villageOrTown}, ${deliveryAddress.district}, ${deliveryAddress.state} - ${deliveryAddress.pincode}"
        } else {
            "Store Pickup"
        }

        val orderId = "ORD-" + System.currentTimeMillis() + "-" + (1000..9999).random()
        val orderMap = hashMapOf<String, Any?>(
            "orderId" to orderId,
            "customerId" to uid,
            "customerName" to customerName,
            "customer" to customerName,
            "customerMobile" to customerMobile,
            "phone" to customerMobile,
            "fulfillmentType" to fulfillmentType,
            "orderType" to fulfillmentType,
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
            "address" to readableAddress,
            "items" to verifiedItems,
            "itemCount" to items.sumOf { it.quantity },
            "subtotal" to recalculatedSubtotal,
            "deliveryFee" to 0.0,
            "grandTotal" to recalculatedSubtotal,
            "totalAmount" to recalculatedSubtotal,
            "paymentMethod" to "COD",
            "paymentStatus" to "PENDING",
            "orderStatus" to "PENDING",
            "status" to "Pending",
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
