<?php

$host = "fdb1032.awardspace.net";      
$user = "4763710_kasitrade";  
$pass = "Selloitswene@20"; 
$db   = "4763710_kasitrade";  

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(["status" => "error", "message" => "Live connection failed"]));
}

$conn->set_charset("utf8mb4"); 
?>
