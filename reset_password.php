<?php
header("Content-Type: application/json");
include "db.php";

$json_data = file_get_contents("php://input");
$data = json_decode($json_data, true);

$email = $data['email'] ?? '';
$newUsername = $data['username'] ?? '';
$newPassword = $data['password'] ?? '';

if(empty($email) || empty($newUsername) || empty($newPassword)){
    echo json_encode(["status" => "error", "message" => "All fields are required"]);
    exit;
}

$check = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
$check->bind_param("s", $email);
$check->execute();
$res = $check->get_result();

if($res->num_rows === 0){
    echo json_encode(["status" => "error", "message" => "No account found with that email address"]);
    exit;
}

$hashed_password = password_hash($newPassword, PASSWORD_DEFAULT);

$stmt = $conn->prepare("UPDATE users SET username = ?, password = ? WHERE email = ?");
$stmt->bind_param("sss", $newUsername, $hashed_password, $email);

if($stmt->execute()){
    echo json_encode(["status" => "success", "message" => "Account reset successful! Please log in with your new details."]);
} else {
    echo json_encode(["status" => "error", "message" => $stmt->error]);
}

$stmt->close();
$check->close();
mysqli_close($conn);
?>
