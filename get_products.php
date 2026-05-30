<?php
header("Content-Type: application/json");
include "db.php";

$sql = "SELECT * FROM products ORDER BY id DESC";
$result = mysqli_query($conn, $sql);

$products = [];

if ($result) {
    while($row = mysqli_fetch_assoc($result)){
        $row['price'] = isset($row['price']) ? (float)$row['price'] : 0.00;
        
        $products[] = $row;
    }
    echo json_encode($products);
} else {
    echo json_encode(["status" => "error", "message" => "Database Query Failed: " . mysqli_error($conn)]);
}

mysqli_close($conn);
?>
