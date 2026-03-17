<?php

/**
 * Application configuration.
 */

return [
    'url'   => getenv('APP_URL') ?: 'http://localhost/projet_stage',
    'env'   => getenv('APP_ENV') ?: 'production',
    'debug' => getenv('APP_DEBUG') === 'true',

    'upload' => [
        'max_size'      => (int)(getenv('UPLOAD_MAX_SIZE') ?: 10485760),
        'allowed_types' => explode(',', getenv('UPLOAD_ALLOWED_TYPES') ?: 'pdf,doc,docx,xls,xlsx,ppt,pptx,txt,jpg,jpeg,png,gif,zip'),
        'path'          => dirname(__DIR__) . '/uploads',
    ],

    'session' => [
        'lifetime' => (int)(getenv('SESSION_LIFETIME') ?: 3600),
    ],
];
