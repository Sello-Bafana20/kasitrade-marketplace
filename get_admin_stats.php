<?php
header("Content-Type: application/json");
include "db.php";


$userQuery = mysqli_query($conn, "SELECT COUNT(id) as total_users FROM users WHERE role = 'user'");
$userData = mysqli_fetch_assoc($userQuery);
$totalUsers = $userData['total_users'] ?? 0;


$productQuery = mysqli_query($conn, "SELECT COUNT(id) as total_products, IFNULL(SUM(price), 0) as total_revenue FROM products");
$productData = mysqli_fetch_assoc($productQuery);

$totalProducts = $productData['total_products'] ?? 0;
$totalRevenue = $productData['total_revenue'] ?? 0;

echo json_encode([
    "status" => "success",
    "total_users" => (int)$totalUsers,
    "total_products" => (int)$totalProducts,
    "total_revenue" => number_format((float)$totalRevenue, 2, '.', '')
]);

mysqli_close($conn);
?>
