<?php
header("Content-Type: application/json");
include "db.php";

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

$id = $data['id'] ?? '';
$price = $data['price'] ?? '';

if (empty($id) || empty($price)) {
    echo json_encode(["status" => "error", "message" => "Missing update target identifier or parameter data values."]);
    exit;
}

$stmt = $conn->prepare("UPDATE products SET price = ? WHERE id = ?");
$stmt->bind_param("di", $price, $id);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Product price updated successfully!"]);
} else {
    echo json_encode(["status" => "error", "message" => $stmt->error]);
}

$stmt->close();
mysqli_close($conn);
?>
