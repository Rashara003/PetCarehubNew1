<?php
// backend/config/jwt.php

define('JWT_SECRET', getenv('JWT_SECRET') ?: 'pet_care_hub_super_secret_key_1234567890');
define('JWT_EXPIRY', 1800); // 30 minutes in seconds
