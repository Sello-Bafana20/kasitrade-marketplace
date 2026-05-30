<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}


 include "db.php"; 

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

$username = $data['username'] ?? '';
$password = $data['password'] ?? '';

if(empty($username) || empty($password)){
    echo json_encode(["status" => "error", "message" => "Fill all fields"]);
    exit;
}

$stmt = $conn->prepare("SELECT username, password, role FROM users WHERE username=? LIMIT 1");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if($result->num_rows > 0){
    $user = $result->fetch_assoc();

    if(password_verify($password, $user['password'])) {
        echo json_encode([
            "status" => "success",
            "username" => $user['username'],
            "role" => $user['role']
        ]);
    } else {
        echo json_encode([
            "status" => "error",
            "message" => "Wrong login details"
        ]);
    }
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Wrong login details"
    ]);
}

$stmt->close();
$conn->close();
?>
