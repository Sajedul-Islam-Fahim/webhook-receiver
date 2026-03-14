<?php

use App\Http\Controllers\WebhookReceiverController;
use Illuminate\Support\Facades\Route;

Route::any('/webhook/{uuid}', [WebhookReceiverController::class, 'receive']);
