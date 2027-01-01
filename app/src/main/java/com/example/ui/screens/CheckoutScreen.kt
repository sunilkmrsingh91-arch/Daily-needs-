package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.ui.theme.DailyGreenDark
import com.example.ui.theme.DailyGreenLight
import com.example.ui.theme.DailyGreenPrimary
import com.example.viewmodel.DailyNeedsViewModel
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CheckoutScreen(
    viewModel: DailyNeedsViewModel,
    onBack: () -> Unit,
    onNavigateToProfile: () -> Unit
) {
    val cartItems by viewModel.cartItems.collectAsState()
    val addresses by viewModel.addresses.collectAsState()
    val profile by viewModel.customerProfile.collectAsState()
    val subtotal = viewModel.cartSubtotal

    var fulfilmentOption by remember { mutableStateOf("delivery") } // "delivery" or "pickup"
    var selectedAddressId by remember { 
        mutableStateOf(addresses.find { it.isDefault }?.id ?: addresses.firstOrNull()?.id ?: "") 
    }

    LaunchedEffect(addresses) {
        if (selectedAddressId.isBlank() && addresses.isNotEmpty()) {
            selectedAddressId = addresses.find { it.isDefault }?.id ?: addresses.first().id
        }
    }

    var customerName by remember { mutableStateOf(profile.fullName) }
    var customerMobile by remember { mutableStateOf(profile.mobile) }

    LaunchedEffect(profile) {
        if (customerName.isBlank() && profile.fullName.isNotBlank()) {
            customerName = profile.fullName
        }
        if (customerMobile.isBlank() && profile.mobile.isNotBlank()) {
            customerMobile = profile.mobile
        }
    }

    var isSubmitting by remember { mutableStateOf(false) }
    var validationError by remember { mutableStateOf<String?>(null) }
    var placedOrderId by remember { mutableStateOf<String?>(null) }

    val scope = rememberCoroutineScope()

    if (placedOrderId != null) {
        // Order Success Screen
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text("Order Placed Successfully", color = Color.White) },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = DailyGreenPrimary)
                )
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .background(MaterialTheme.colorScheme.background),
                contentAlignment = Alignment.Center
            ) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(24.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    elevation = CardDefaults.cardElevation(defaultElevation = 4.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            imageVector = Icons.Default.CheckCircle,
                            contentDescription = "Success",
                            tint = DailyGreenPrimary,
                            modifier = Modifier.size(64.dp)
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = "Order Successfully Placed!",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            color = DailyGreenDark
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Order ID: ${placedOrderId}",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = Color.DarkGray
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Payment Method: Cash on Delivery (COD)",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.Gray
                        )
                        Spacer(modifier = Modifier.height(24.dp))
                        Button(
                            onClick = onBack,
                            colors = ButtonDefaults.buttonColors(containerColor = DailyGreenPrimary),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth().height(48.dp)
                        ) {
                            Text(text = "Back to Home", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
        return
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Checkout & Place Order", color = Color.White) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = DailyGreenPrimary)
            )
        },
        bottomBar = {
            Surface(
                tonalElevation = 8.dp,
                color = MaterialTheme.colorScheme.surface
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(text = "Total Payable", style = MaterialTheme.typography.bodySmall, color = Color.Gray)
                        Text(
                            text = "₹${subtotal.toInt()}",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            color = DailyGreenDark
                        )
                    }
                    Button(
                        onClick = {
                            if (cartItems.isEmpty()) {
                                validationError = "Your cart is empty."
                                return@Button
                            }
                            if (customerName.isBlank()) {
                                validationError = "Please enter customer name."
                                return@Button
                            }
                            if (!Regex("^\\d{10}$").matches(customerMobile)) {
                                validationError = "Please enter a valid 10-digit mobile number."
                                return@Button
                            }
                            if (fulfilmentOption == "delivery") {
                                if (selectedAddressId.isBlank() || addresses.none { it.id == selectedAddressId }) {
                                    validationError = "Please select a valid saved delivery address."
                                    return@Button
                                }
                            }

                            validationError = null
                            isSubmitting = true

                            scope.launch {
                                val result = viewModel.placeOrder(
                                    customerName = customerName,
                                    customerMobile = customerMobile,
                                    fulfillmentType = fulfilmentOption,
                                    selectedAddressId = selectedAddressId
                                )
                                isSubmitting = false
                                result.fold(
                                    onSuccess = { orderId ->
                                        placedOrderId = orderId
                                    },
                                    onFailure = { err ->
                                        validationError = "Failed to place order: ${err.localizedMessage}"
                                    }
                                )
                            }
                        },
                        enabled = !isSubmitting,
                        colors = ButtonDefaults.buttonColors(containerColor = DailyGreenPrimary),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.height(48.dp)
                    ) {
                        if (isSubmitting) {
                            CircularProgressIndicator(color = Color.White, modifier = Modifier.size(24.dp), strokeWidth = 2.dp)
                        } else {
                            Text(text = "Place Order (COD)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        }
                    }
                }
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .background(MaterialTheme.colorScheme.background),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 100.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Validation Error Banner
            if (validationError != null) {
                item {
                    Surface(
                        color = Color(0xFFFEE2E2),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = validationError ?: "",
                            color = Color(0xFFB91C1C),
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                }
            }

            // 0. Customer Details
            item {
                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text(
                            text = "ग्राहक विवरण (Customer Details)",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        OutlinedTextField(
                            value = customerName,
                            onValueChange = { customerName = it },
                            label = { Text("पूरा नाम (Full Name)*") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        OutlinedTextField(
                            value = customerMobile,
                            onValueChange = { customerMobile = it },
                            label = { Text("मोबाइल नंबर (10 अंक)*") },
                            singleLine = true,
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }

            // 1. Fulfilment Option
            item {
                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "डिलिवरी का तरीका (Fulfilment Option)",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            OutlinedButton(
                                onClick = { fulfilmentOption = "delivery" },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = if (fulfilmentOption == "delivery") DailyGreenLight else Color.Transparent
                                ),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(text = "🏠 Home Delivery", color = if (fulfilmentOption == "delivery") DailyGreenDark else Color.DarkGray, fontWeight = FontWeight.Bold)
                            }

                            OutlinedButton(
                                onClick = { fulfilmentOption = "pickup" },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.outlinedButtonColors(
                                    containerColor = if (fulfilmentOption == "pickup") DailyGreenLight else Color.Transparent
                                ),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(text = "🏪 Store Pickup", color = if (fulfilmentOption == "pickup") DailyGreenDark else Color.DarkGray, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            // 2. Delivery Address Section (if Home Delivery)
            if (fulfilmentOption == "delivery") {
                item {
                    Card(
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "डिलिवरी पता (Delivery Address)*",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                TextButton(onClick = onNavigateToProfile) {
                                    Text(text = "Manage in Profile", color = DailyGreenPrimary, fontSize = 12.sp)
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))

                            if (addresses.isEmpty()) {
                                Column(
                                    modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(text = "No saved delivery address found. Please add one in Profile.", color = Color.Gray, fontSize = 13.sp, textAlign = TextAlign.Center)
                                    Spacer(modifier = Modifier.height(8.dp))
                                    Button(
                                        onClick = onNavigateToProfile,
                                        colors = ButtonDefaults.buttonColors(containerColor = DailyGreenPrimary),
                                        shape = RoundedCornerShape(8.dp)
                                    ) {
                                        Text(text = "Add Address in Profile")
                                    }
                                }
                            } else {
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    addresses.forEach { addr ->
                                        val isSelected = selectedAddressId == addr.id
                                        Surface(
                                            shape = RoundedCornerShape(8.dp),
                                            color = if (isSelected) DailyGreenLight else MaterialTheme.colorScheme.background,
                                            border = BorderStroke(1.dp, if (isSelected) DailyGreenPrimary else Color.LightGray),
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clickable { selectedAddressId = addr.id }
                                        ) {
                                            Row(
                                                modifier = Modifier.padding(12.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                RadioButton(
                                                    selected = isSelected,
                                                    onClick = { selectedAddressId = addr.id },
                                                    colors = RadioButtonDefaults.colors(selectedColor = DailyGreenPrimary)
                                                )
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Column(modifier = Modifier.weight(1f)) {
                                                    Row {
                                                        Text(
                                                            text = "${addr.houseNumber}, ${addr.street}",
                                                            fontWeight = FontWeight.Bold,
                                                            fontSize = 14.sp
                                                        )
                                                        if (addr.isDefault) {
                                                            Spacer(modifier = Modifier.width(6.dp))
                                                            Text(text = "(Default)", color = DailyGreenDark, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                                        }
                                                    }
                                                    Text(
                                                        text = "${addr.villageOrTown}, ${addr.district}, ${addr.state} - ${addr.pincode}",
                                                        style = MaterialTheme.typography.bodySmall,
                                                        color = Color.Gray
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // 3. Order Items Summary
            item {
                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "ऑर्डर सारांश (${cartItems.sumOf { it.quantity }} Items)",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(12.dp))

                        cartItems.forEach { cartItem ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(vertical = 6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(6.dp))
                                            .background(DailyGreenLight),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        if (cartItem.product.imageUrl.isNotBlank()) {
                                            AsyncImage(
                                                model = cartItem.product.imageUrl,
                                                contentDescription = cartItem.product.name,
                                                modifier = Modifier.fillMaxSize(),
                                                contentScale = ContentScale.Crop
                                            )
                                        } else {
                                            Text(text = "🛍️", fontSize = 20.sp)
                                        }
                                    }
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column {
                                        Text(
                                            text = cartItem.product.name,
                                            style = MaterialTheme.typography.bodyMedium,
                                            fontWeight = FontWeight.SemiBold,
                                            maxLines = 1
                                        )
                                        Text(
                                            text = "Qty: ${cartItem.quantity} x ₹${cartItem.product.price.toInt()}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = Color.Gray
                                        )
                                    }
                                }
                                Text(
                                    text = "₹${(cartItem.product.price * cartItem.quantity).toInt()}",
                                    fontWeight = FontWeight.Bold,
                                    color = DailyGreenDark
                                )
                            }
                        }
                    }
                }
            }

            // 4. Bill Details
            item {
                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(
                            text = "बिल विवरण (Bill Details)",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(12.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = "Item Subtotal", color = Color.Gray)
                            Text(text = "₹${subtotal.toInt()}", fontWeight = FontWeight.SemiBold)
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = "Delivery Fee", color = Color.Gray)
                            Text(text = "FREE", color = DailyGreenDark, fontWeight = FontWeight.Bold)
                        }
                        HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(text = "Grand Total", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            Text(text = "₹${subtotal.toInt()}", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = DailyGreenDark)
                        }
                    }
                }
            }
        }
    }
}
