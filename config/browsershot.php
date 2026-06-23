<?php

return [
    /*
     * Node.js executable path
     */
    'node_path' => env('NODE_PATH', 'C:\Program Files\nodejs\node.exe'),

    /*
     * NPM executable path
     */
    'npm_path' => env('NPM_PATH', 'C:\Program Files\nodejs\npm.cmd'),

    /*
     * Chrome executable path for Browsershot
     */
    'chrome_path' => env('CHROME_PATH', 'C:\Program Files\Google\Chrome\Application\chrome.exe'),

    /*
     * Puppeteer options
     */
    'puppeteer' => [
        'timeout' => 120,
        'args' => [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--disable-web-security',
        ],
    ],
];