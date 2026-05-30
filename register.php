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
$email = $data['email'] ?? '';

if(empty($username) || empty($password) || empty($email)){
    echo json_encode(["status"=>"error","message"=>"Missing fields"]);
    exit;
}

$check = $conn->prepare("SELECT id FROM users WHERE username=? OR email=?");
$check->bind_param("ss", $username, $email);
$check->execute();
$res = $check->get_result();

if($res->num_rows > 0){
    echo json_encode(["status"=>"error","message"=>"User already exists"]);
    exit;
}

$hashed_password = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare(
    "INSERT INTO users(username,password,email,role) VALUES (?,?,?,'user')"
);

$stmt->bind_param("sss", $username, $hashed_password, $email);

if($stmt->execute()){
    echo json_encode(["status"=>"success","message"=>"User registered successfully"]);
}else{
    echo json_encode(["status"=>"error","message"=>$stmt->error]);
}

$stmt->close();
$conn->close();
?>
