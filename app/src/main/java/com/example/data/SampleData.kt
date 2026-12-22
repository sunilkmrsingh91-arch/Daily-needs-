package com.example.data

import com.example.model.Category
import com.example.model.Product

object SampleData {
    val categories = listOf(
        Category("cat_1", "Fruits & Veggies", "🥦", 42),
        Category("cat_2", "Dairy & Breakfast", "🥛", 28),
        Category("cat_3", "Atta, Rice & Dal", "🌾", 35),
        Category("cat_4", "Snacks & Drinks", "🧃", 50),
        Category("cat_5", "Personal Care", "🧼", 20),
        Category("cat_6", "Household Items", "🧹", 25)
    )

    val products = listOf(
        Product("p1", "Fresh Organic Tomato", "cat_1", 30.0, 40.0, "1 kg", true, 4.6, "25% OFF"),
        Product("p2", "Amul Fresh Taaza Milk", "cat_2", 32.0, 34.0, "500 ml", true, 4.8, "Fresh"),
        Product("p3", "Aashirvaad Shuddh Chakki Atta", "cat_3", 240.0, 280.0, "5 kg", true, 4.9, "Best Seller"),
        Product("p4", "India Gate Basmati Rice", "cat_3", 110.0, 130.0, "1 kg", true, 4.7),
        Product("p5", "Fresh Green Coriander", "cat_1", 15.0, 20.0, "1 bunch", true, 4.5),
        Product("p6", "Farm Fresh Brown Eggs", "cat_2", 75.0, 85.0, "6 pcs", true, 4.7),
        Product("p7", "Real Activ Orange Juice", "cat_4", 120.0, 140.0, "1 L", true, 4.6, "10% OFF"),
        Product("p8", "Potato & Onion Combo", "cat_1", 60.0, 75.0, "2 kg", true, 4.4, "Combo"),
        Product("p9", "Maggi 2-Minute Noodles", "cat_4", 60.0, 64.0, "4 pack", true, 4.9),
        Product("p10", "Amul Butter Pack", "cat_2", 58.0, 60.0, "100 g", true, 4.9),
        Product("p11", "Colgate Strong Teeth Paste", "cat_5", 95.0, 110.0, "150 g", true, 4.5),
        Product("p12", "Surf Excel Easy Wash Detergent", "cat_6", 135.0, 150.0, "1 kg", true, 4.7)
    )
}
