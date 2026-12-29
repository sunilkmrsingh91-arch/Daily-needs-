package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.model.CustomerProfile
import com.example.model.DeliveryAddress
import com.example.ui.theme.DailyGreenDark
import com.example.ui.theme.DailyGreenLight
import com.example.ui.theme.DailyGreenPrimary
import com.example.viewmodel.DailyNeedsViewModel
import java.util.UUID

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(
    viewModel: DailyNeedsViewModel,
    onNavigateToOrders: () -> Unit
) {
    val profile by viewModel.customerProfile.collectAsState()
    val addresses by viewModel.addresses.collectAsState()

    var showEditProfileDialog by remember { mutableStateOf(false) }
    var showAddressDialog by remember { mutableStateOf(false) }
    var editingAddress by remember { mutableStateOf<DeliveryAddress?>(null) }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(bottom = 80.dp)
    ) {
        // Profile Header
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(DailyGreenPrimary)
                    .padding(24.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Surface(
                        shape = CircleShape,
                        color = Color.White,
                        modifier = Modifier.size(80.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Default.Person,
                                contentDescription = "Profile",
                                tint = DailyGreenPrimary,
                                modifier = Modifier.size(48.dp)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = profile.fullName.ifBlank { "Daily Needs ग्राहक" },
                        style = MaterialTheme.typography.titleLarge,
                        color = Color.White,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = if (profile.mobile.isNotBlank()) "+91 ${profile.mobile}" else "मोबाइल नंबर जोड़ें",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.9f)
                    )
                    if (profile.email.isNotBlank()) {
                        Text(
                            text = profile.email,
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.8f)
                        )
                    }
                    Spacer(modifier = Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { showEditProfileDialog = true },
                            colors = ButtonDefaults.buttonColors(containerColor = Color.White),
                            shape = RoundedCornerShape(20.dp),
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.Edit, contentDescription = "Edit", tint = DailyGreenPrimary, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(text = "प्रोफाइल संपादित करें", color = DailyGreenPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = onNavigateToOrders,
                            colors = ButtonDefaults.buttonColors(containerColor = DailyGreenDark),
                            shape = RoundedCornerShape(20.dp),
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Default.ShoppingBag, contentDescription = "Orders", tint = Color.White, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(text = "मेरे ऑर्डर्स (Orders)", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Tagline Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = DailyGreenLight)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "हर दिन की जरूरत, अब आपके मोबाइल पर।",
                            style = MaterialTheme.typography.bodyLarge,
                            fontWeight = FontWeight.Bold,
                            color = DailyGreenDark,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                if (errorMessage != null) {
                    Surface(
                        color = Color(0xFFFEE2E2),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = errorMessage ?: "",
                            color = Color(0xFFB91C1C),
                            style = MaterialTheme.typography.bodySmall,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                }

                // Delivery Addresses Section Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "डिलीवरी पते (Delivery Addresses)",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Button(
                        onClick = {
                            editingAddress = null
                            showAddressDialog = true
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = DailyGreenPrimary),
                        shape = RoundedCornerShape(8.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Icon(Icons.Default.Add, contentDescription = "Add", modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(text = "नया पता जोड़ें", fontSize = 12.sp)
                    }
                }

                // Addresses List
                if (addresses.isEmpty()) {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(24.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(text = "कोई पता सहेजा नहीं गया है। कृपया नया पता जोड़ें।", color = Color.Gray, fontSize = 13.sp)
                        }
                    }
                } else {
                    addresses.forEach { address ->
                        AddressCard(
                            address = address,
                            onEdit = {
                                editingAddress = address
                                showAddressDialog = true
                            },
                            onDelete = {
                                viewModel.deleteAddress(address.id)
                            },
                            onSetDefault = {
                                viewModel.setDefaultAddress(address.id)
                            }
                        )
                    }
                }

                // Support Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(imageVector = Icons.Default.Phone, contentDescription = "Support", tint = DailyGreenPrimary)
                        Spacer(modifier = Modifier.width(16.dp))
                        Column {
                            Text(text = "Customer Support", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(text = "support@dailyneeds.com • 1800-123-4567", color = Color.Gray, fontSize = 12.sp)
                        }
                    }
                }

                // App Info Card
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(imageVector = Icons.Default.Info, contentDescription = "Info", tint = DailyGreenPrimary)
                        Spacer(modifier = Modifier.width(16.dp))
                        Column {
                            Text(text = "App Version", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(text = "Daily Needs v1.0 (Customer App)", color = Color.Gray, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }

    // Edit Profile Dialog
    if (showEditProfileDialog) {
        EditProfileDialog(
            initialProfile = profile,
            onDismiss = { showEditProfileDialog = false },
            onSave = { name, mobile, email ->
                if (name.isBlank()) {
                    errorMessage = "कृपया पूरा नाम दर्ज करें।"
                    return@EditProfileDialog
                }
                if (!Regex("^\\d{10}$").matches(mobile)) {
                    errorMessage = "मोबाइल नंबर 10 अंकों का वैध भारतीय नंबर होना चाहिए।"
                    return@EditProfileDialog
                }
                errorMessage = null
                viewModel.updateProfile(name, mobile, email)
                showEditProfileDialog = false
            }
        )
    }

    // Add / Edit Address Dialog
    if (showAddressDialog) {
        AddressFormDialog(
            addressToEdit = editingAddress,
            onDismiss = { showAddressDialog = false },
            onSave = { newAddr ->
                if (newAddr.houseNumber.isBlank() || newAddr.street.isBlank() || newAddr.villageOrTown.isBlank() || newAddr.district.isBlank() || newAddr.state.isBlank()) {
                    errorMessage = "कृपया सभी आवश्यक पता फ़ील्ड भरें।"
                    return@AddressFormDialog
                }
                if (!Regex("^\\d{6}$").matches(newAddr.pincode)) {
                    errorMessage = "पिन कोड 6 अंकों का वैध भारतीय पिन कोड होना चाहिए।"
                    return@AddressFormDialog
                }
                errorMessage = null
                if (editingAddress == null) {
                    viewModel.addAddress(newAddr)
                } else {
                    viewModel.updateAddress(newAddr)
                }
                showAddressDialog = false
            }
        )
    }
}

@Composable
fun AddressCard(
    address: DeliveryAddress,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    onSetDefault: () -> Unit
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(imageVector = Icons.Default.Home, contentDescription = "Home", tint = DailyGreenPrimary, modifier = Modifier.size(20.dp))
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "${address.houseNumber}, ${address.street}",
                        fontWeight = FontWeight.Bold,
                        fontSize = 15.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
                if (address.isDefault) {
                    Surface(
                        color = DailyGreenLight,
                        shape = RoundedCornerShape(6.dp)
                    ) {
                        Text(
                            text = "डिफ़ॉल्ट (Default)",
                            color = DailyGreenDark,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = "${address.villageOrTown}, ${address.district}, ${address.state} - ${address.pincode}",
                style = MaterialTheme.typography.bodyMedium,
                color = Color.Gray
            )
            if (address.landmark.isNotBlank()) {
                Text(
                    text = "लैंडमार्क: ${address.landmark}",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.DarkGray
                )
            }

            Spacer(modifier = Modifier.height(12.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                if (!address.isDefault) {
                    TextButton(onClick = onSetDefault) {
                        Text(text = "डिफ़ॉल्ट सेट करें", color = DailyGreenPrimary, fontSize = 12.sp)
                    }
                } else {
                    Spacer(modifier = Modifier.width(1.dp))
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    IconButton(onClick = onEdit, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Default.Edit, contentDescription = "Edit", tint = DailyGreenDark, modifier = Modifier.size(18.dp))
                    }
                    IconButton(onClick = onDelete, modifier = Modifier.size(32.dp)) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color.Red, modifier = Modifier.size(18.dp))
                    }
                }
            }
        }
    }
}

@Composable
fun EditProfileDialog(
    initialProfile: CustomerProfile,
    onDismiss: () -> Unit,
    onSave: (String, String, String) -> Unit
) {
    var name by remember { mutableStateOf(initialProfile.fullName) }
    var mobile by remember { mutableStateOf(initialProfile.mobile) }
    var email by remember { mutableStateOf(initialProfile.email) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(text = "प्रोफाइल संपादित करें (Edit Profile)") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("पूरा नाम (Full Name)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = mobile,
                    onValueChange = { mobile = it },
                    label = { Text("मोबाइल नंबर (10 अंक)") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("ईमेल (वैकल्पिक)") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onSave(name, mobile, email) },
                colors = ButtonDefaults.buttonColors(containerColor = DailyGreenPrimary)
            ) {
                Text("सहेजें (Save)")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("रद्द करें")
            }
        }
    )
}

@Composable
fun AddressFormDialog(
    addressToEdit: DeliveryAddress?,
    onDismiss: () -> Unit,
    onSave: (DeliveryAddress) -> Unit
) {
    var houseNumber by remember { mutableStateOf(addressToEdit?.houseNumber ?: "") }
    var street by remember { mutableStateOf(addressToEdit?.street ?: "") }
    var villageOrTown by remember { mutableStateOf(addressToEdit?.villageOrTown ?: "") }
    var district by remember { mutableStateOf(addressToEdit?.district ?: "") }
    var state by remember { mutableStateOf(addressToEdit?.state ?: "Delhi") }
    var pincode by remember { mutableStateOf(addressToEdit?.pincode ?: "") }
    var landmark by remember { mutableStateOf(addressToEdit?.landmark ?: "") }
    var isDefault by remember { mutableStateOf(addressToEdit?.isDefault ?: false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(text = if (addressToEdit == null) "नया पता जोड़ें" else "पता संपादित करें") },
        text = {
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.height(400.dp)
            ) {
                item {
                    OutlinedTextField(
                        value = houseNumber,
                        onValueChange = { houseNumber = it },
                        label = { Text("मकान/भवन नंबर (House No.)*") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = street,
                        onValueChange = { street = it },
                        label = { Text("स्ट्रीट/मोहल्ला (Street/Locality)*") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = villageOrTown,
                        onValueChange = { villageOrTown = it },
                        label = { Text("गाँव/शहर (Town/City)*") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = district,
                        onValueChange = { district = it },
                        label = { Text("जिला (District)*") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = state,
                        onValueChange = { state = it },
                        label = { Text("राज्य (State)*") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = pincode,
                        onValueChange = { pincode = it },
                        label = { Text("पिन कोड (6 अंक)*") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = landmark,
                        onValueChange = { landmark = it },
                        label = { Text("लैंडमार्क (वैकल्पिक)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val newAddr = DeliveryAddress(
                        id = addressToEdit?.id ?: UUID.randomUUID().toString(),
                        houseNumber = houseNumber,
                        street = street,
                        villageOrTown = villageOrTown,
                        district = district,
                        state = state,
                        pincode = pincode,
                        landmark = landmark,
                        isDefault = isDefault || addressToEdit == null
                    )
                    onSave(newAddr)
                },
                colors = ButtonDefaults.buttonColors(containerColor = DailyGreenPrimary)
            ) {
                Text("सहेजें (Save)")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("रद्द करें")
            }
        }
    )
}
