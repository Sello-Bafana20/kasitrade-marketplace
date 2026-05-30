<?php
header("Content-Type: application/json");
include "db.php";

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

$buyer = $data['buyer'] ?? 'Anonymous Guest';
$items = $data['items'] ?? [];

if (empty($items)) {
    echo json_encode(["status" => "error", "message" => "No items found in your order payload structure."]);
    exit;
}

foreach ($items as $product) {
    $productId = $product['id'];
    
    $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
    $stmt->bind_param("i", $productId);
    $stmt->execute();
    $stmt->close();
}

echo json_encode([
    "status" => "success", 
    "message" => "Order placed successfully! The items have been secured, please contact your community seller to pick up your products."
]);

mysqli_close($conn);
?>
