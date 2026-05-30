<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include "db.php";

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

if ($data === null) {
    echo json_encode(["status" => "error", "message" => "Invalid JSON payload received by server."]);
    exit;
}

$name        = $data['name'] ?? '';
$price       = $data['price'] ?? '';
$location    = $data['location'] ?? '';
$description = $data['description'] ?? '';
$image       = $data['image'] ?? '';

$sellerName    = $data['sellerName'] ?? $data['sellername'] ?? '';
$sellerContact = $data['sellerContact'] ?? $data['sellercontact'] ?? '';
$owner         = $data['owner'] ?? '';

if (empty($sellerName) || $sellerName === "Anonymous" || $sellerName === "Unknown") {
    $sellerName = "Active Merchant"; 
}
if (empty($owner) || $owner === "Anonymous" || $owner === "Unknown") {
    $owner = $sellerName; 
}
if (empty($sellerContact) || trim($sellerContact) === "" || $sellerContact === "N/A") {
    $sellerContact = "Contact Office Directly"; 
}

if (empty($name) || empty($price)) {
    echo json_encode(["status" => "error", "message" => "Missing required fields: Name and Price are mandatory."]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO products (name, price, location, description, sellerName, sellerContact, image, owner) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

if (!$stmt) {
    echo json_encode(["status" => "error", "message" => "SQL Prepare failure: " . $conn->error]);
    exit;
}

$stmt->bind_param("sdssssss", $name, $price, $location, $description, $sellerName, $sellerContact, $image, $owner);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Product added successfully"]);
} else {
    echo json_encode(["status" => "error", "message" => "Database Execution Failure: " . $stmt->error]);
}

$stmt->close();
mysqli_close($conn);
?>
