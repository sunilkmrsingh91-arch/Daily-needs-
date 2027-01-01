package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.OrderModel
import com.example.ui.theme.DailyGreenDark
import com.example.ui.theme.DailyGreenLight
import com.example.ui.theme.DailyGreenPrimary
import com.example.viewmodel.DailyNeedsViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OrdersScreen(
    viewModel: DailyNeedsViewModel,
    onBack: () -> Unit
) {
    val orders by viewModel.orders.collectAsState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("मेरे ऑर्डर्स (My Orders & Status)", color = Color.White) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = DailyGreenPrimary)
            )
        }
    ) { innerPadding ->
        if (orders.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .background(MaterialTheme.colorScheme.background),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(imageVector = Icons.Default.ShoppingBag, contentDescription = "No Orders", tint = Color.Gray, modifier = Modifier.size(64.dp))
                    Text(text = "कोई ऑर्डर नहीं मिला (No Orders Placed Yet)", color = Color.Gray, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .background(MaterialTheme.colorScheme.background),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(orders) { order ->
                    OrderCard(order = order)
                }
            }
        }
    }
}

@Composable
fun OrderCard(order: OrderModel) {
    val normStatus = order.orderStatus.uppercase().replace(" ", "_").replace("-", "_").trim()
    val isAccepted = normStatus == "ACCEPTED"
    val isDelivered = normStatus == "DELIVERED"

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        border = if (isAccepted) androidx.compose.foundation.BorderStroke(1.5.dp, DailyGreenPrimary) else null
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Order ID: ${order.orderId}",
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = DailyGreenDark
                )
                OrderStatusBadge(status = order.orderStatus)
            }

            // Highlight message for Accepted or other key states
            val statusMessage = getHindiStatusMessage(order.orderStatus)
            Surface(
                color = if (isAccepted) DailyGreenLight else Color(0xFFF3F4F6),
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (isAccepted || isDelivered) {
                        Icon(
                            imageVector = Icons.Default.CheckCircle,
                            contentDescription = "Status",
                            tint = if (isAccepted) DailyGreenPrimary else Color(0xFF047857),
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                    }
                    Text(
                        text = statusMessage,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (isAccepted) DailyGreenDark else Color.DarkGray
                    )
                }
            }

            HorizontalDivider()

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(text = "Type: ${order.fulfillmentType}", fontSize = 12.sp, color = Color.Gray)
                Text(text = "Items: ${order.itemCount}", fontSize = 12.sp, color = Color.Gray)
            }

            order.items.forEach { item ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(text = "${item.productName} x ${item.quantity}", fontSize = 13.sp, modifier = Modifier.weight(1f))
                    Text(text = "₹${item.lineTotal.toInt()}", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                }
            }

            HorizontalDivider()

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(text = "Grand Total (COD)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Text(text = "₹${order.grandTotal.toInt()}", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = DailyGreenPrimary)
            }
        }
    }
}

fun getHindiStatusMessage(status: String): String {
    val norm = status.uppercase().replace(" ", "_").replace("-", "_").trim()
    return when (norm) {
        "PENDING", "PLACED", "ORDER_PLACED" -> "आपका ऑर्डर प्राप्त हो गया है और समीक्षाधीन है।"
        "ACCEPTED" -> "आपका ऑर्डर स्वीकार कर लिया गया है।"
        "PREPARING" -> "आपका ऑर्डर पैक और तैयार किया जा रहा है।"
        "READY_FOR_DELIVERY", "READY" -> "आपका ऑर्डर डिलीवरी के लिए तैयार है।"
        "OUT_FOR_DELIVERY", "ON_THE_WAY" -> "आपका ऑर्डर डिलीवरी के लिए रास्ते में है।"
        "DELIVERED" -> "आपका ऑर्डर सफलतापूर्वक डिलीवर हो गया है।"
        "CANCELLED", "CANCELED" -> "आपका ऑर्डर रद्द कर दिया गया है।"
        else -> "वर्तमान स्थिति: $status"
    }
}

@Composable
fun OrderStatusBadge(status: String) {
    val norm = status.uppercase().replace(" ", "_").replace("-", "_").trim()
    val (bgColor, textColor, label) = when (norm) {
        "PLACED", "PENDING", "ORDER_PLACED" -> Triple(Color(0xFFFEF3C7), Color(0xFFD97706), "Pending")
        "ACCEPTED" -> Triple(DailyGreenLight, DailyGreenDark, "Accepted")
        "PREPARING" -> Triple(Color(0xFFDBEAFE), Color(0xFF1D4ED8), "Preparing")
        "READY_FOR_DELIVERY", "READY" -> Triple(Color(0xFFE0E7FF), Color(0xFF4338CA), "Ready for Delivery")
        "OUT_FOR_DELIVERY", "ON_THE_WAY" -> Triple(Color(0xFFE0E7FF), Color(0xFF4338CA), "Out for Delivery")
        "DELIVERED" -> Triple(Color(0xFFD1FAE5), Color(0xFF047857), "Delivered")
        "CANCELLED", "CANCELED" -> Triple(Color(0xFFFEE2E2), Color(0xFFB91C1C), "Cancelled")
        else -> Triple(Color(0xFFF3F4F6), Color(0xFF374151), status)
    }

    Surface(
        color = bgColor,
        shape = RoundedCornerShape(6.dp)
    ) {
        Text(
            text = label,
            color = textColor,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
        )
    }
}
