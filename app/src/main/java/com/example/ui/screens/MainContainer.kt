package com.example.ui.screens

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import com.example.ui.theme.DailyGreenPrimary
import com.example.viewmodel.DailyNeedsViewModel

sealed class Screen(val route: String, val title: String, val icon: ImageVector?) {
    object Home : Screen("home", "Home", Icons.Default.Home)
    object Categories : Screen("categories", "Categories", Icons.Default.List)
    object Cart : Screen("cart", "Cart", Icons.Default.ShoppingCart)
    object Profile : Screen("profile", "Profile", Icons.Default.Person)
    object Checkout : Screen("checkout", "Checkout", null)
    object Orders : Screen("orders", "Orders", null)
}

@Composable
fun MainContainer(viewModel: DailyNeedsViewModel) {
    var currentScreen by remember { mutableStateOf<Screen>(Screen.Home) }
    val cartItems by viewModel.cartItems.collectAsState()
    val cartTotalCount = cartItems.sumOf { it.quantity }

    Scaffold(
        bottomBar = {
            if (currentScreen != Screen.Checkout && currentScreen != Screen.Orders) {
                NavigationBar(
                    containerColor = MaterialTheme.colorScheme.surface,
                    contentColor = DailyGreenPrimary
                ) {
                    val items = listOf(Screen.Home, Screen.Categories, Screen.Cart, Screen.Profile)
                    items.forEach { screen ->
                        val selected = currentScreen == screen
                        NavigationBarItem(
                            icon = {
                                if (screen == Screen.Cart && cartTotalCount > 0) {
                                    BadgedBox(
                                        badge = { Badge { Text("$cartTotalCount") } }
                                    ) {
                                        Icon(screen.icon!!, contentDescription = screen.title)
                                    }
                                } else {
                                    Icon(screen.icon!!, contentDescription = screen.title)
                                }
                            },
                            label = { Text(screen.title) },
                            selected = selected,
                            onClick = { currentScreen = screen },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = DailyGreenPrimary,
                                selectedTextColor = DailyGreenPrimary,
                                unselectedIconColor = Color.Gray,
                                unselectedTextColor = Color.Gray,
                                indicatorColor = DailyGreenPrimary.copy(alpha = 0.15f)
                            )
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (currentScreen) {
                Screen.Home -> HomeScreen(
                    viewModel = viewModel,
                    onNavigateToCategories = { currentScreen = Screen.Categories },
                    onNavigateToCart = { currentScreen = Screen.Cart }
                )
                Screen.Categories -> CategoriesScreen(
                    viewModel = viewModel,
                    onCategorySelected = { currentScreen = Screen.Home }
                )
                Screen.Cart -> CartScreen(
                    viewModel = viewModel,
                    onNavigateHome = { currentScreen = Screen.Home },
                    onNavigateToCheckout = { currentScreen = Screen.Checkout }
                )
                Screen.Checkout -> CheckoutScreen(
                    viewModel = viewModel,
                    onBack = { currentScreen = Screen.Cart },
                    onNavigateToProfile = { currentScreen = Screen.Profile }
                )
                Screen.Profile -> ProfileScreen(
                    viewModel = viewModel,
                    onNavigateToOrders = { currentScreen = Screen.Orders }
                )
                Screen.Orders -> OrdersScreen(
                    viewModel = viewModel,
                    onBack = { currentScreen = Screen.Profile }
                )
            }
        }
    }
}
