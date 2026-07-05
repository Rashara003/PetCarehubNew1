<?php
// backend/config/mail.php

define('SMTP_HOST', getenv('SMTP_HOST') ?: 'smtp.gmail.com');
define('SMTP_PORT', getenv('SMTP_PORT') ?: 587); // 587 for TLS, 465 for SSL
define('SMTP_SECURE', getenv('SMTP_SECURE') ?: 'tls'); // 'tls' or 'ssl'
define('SMTP_USER', getenv('SMTP_USER') ?: ''); // Set to your Gmail address
define('SMTP_PASS', getenv('SMTP_PASS') ?: ''); // Set to your Gmail App Password
define('SMTP_FROM_EMAIL', getenv('SMTP_FROM_EMAIL') ?: 'no-reply@petcarehub.com');
define('SMTP_FROM_NAME', getenv('SMTP_FROM_NAME') ?: 'Pet Care Hub');

// If set to true, it will write emails to a local file backend/logs/mail.log instead of attempting SMTP connection
define('MAIL_LOCAL_LOG', getenv('MAIL_LOCAL_LOG') !== false ? (bool)getenv('MAIL_LOCAL_LOG') : true);
