<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\WebhookEndpointController;
use App\Http\Controllers\Api\WebhookLogController;
use App\Http\Controllers\Api\DashboardController;
use Illuminate\Support\Facades\Route;

// Auth routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout',     [AuthController::class, 'logout']);
    Route::get('/me',          [AuthController::class, 'me']);
    Route::get('/dashboard',   [DashboardController::class, 'index']);

    // Webhook Endpoints
    Route::apiResource('endpoints', WebhookEndpointController::class);

    // Webhook Logs
    Route::get('endpoints/{webhookEndpoint}/logs',                      [WebhookLogController::class, 'index']);
    Route::get('endpoints/{webhookEndpoint}/logs/{webhookLog}',         [WebhookLogController::class, 'show']);
    Route::delete('endpoints/{webhookEndpoint}/logs/{webhookLog}',      [WebhookLogController::class, 'destroy']);
    Route::delete('endpoints/{webhookEndpoint}/logs',                   [WebhookLogController::class, 'clearAll']);
    Route::post('endpoints/{webhookEndpoint}/logs/mark-read',           [WebhookLogController::class, 'markAllRead']);
    Route::post('endpoints/{webhookEndpoint}/logs/{webhookLog}/retry',  [WebhookLogController::class, 'retry']);
});
