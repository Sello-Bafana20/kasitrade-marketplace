<?php
// Ensure the browser knows this script returns clean JSON data
header("Content-Type: application/json");

include "db.php";


$result = mysqli_query($conn, "SELECT id, username, email, role FROM users");

$users = [];

if ($result) {
    while($row = mysqli_fetch_assoc($result)){
        $users[] = $row;
    }
}

echo json_encode($users);

mysqli_close($conn);
?>
