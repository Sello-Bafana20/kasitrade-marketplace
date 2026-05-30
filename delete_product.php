<?php
header("Content-Type: application/json");

if (!file_exists("db.php")) {
    echo json_encode(["status" => "error", "message" => "db.php connection file is missing"]);
    exit;
}
include "db.php";

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

$id = $data['id'] ?? '';
$username = $data['username'] ?? '';
$role = $data['role'] ?? '';

// Check for required fields
if (empty($id) || empty($username)) {
    echo json_encode(["status" => "error", "message" => "Missing required authentication or product parameters."]);
    exit;
}


if ($role === 'admin') {
    
    $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
    $stmt->bind_param("i", $id);
} else {
    $stmt = $conn->prepare("DELETE FROM products WHERE id = ? AND owner = ?");
    $stmt->bind_param("is", $id, $username);
}

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode(["status" => "success", "message" => "Product deleted successfully!"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Permission Denied: You do not own this product listing."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => $stmt->error]);
}

$stmt->close();
mysqli_close($conn);
?>